import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  KeyboardAvoidingView,
  View,
} from "react-native";

const livingRoomStationery = require("../../assets/images/paper/living-room-stationery.png");

const guestFont = Platform.select({
  ios: "Snell Roundhand",
  android: "cursive",
  default: "cursive",
});

const rowanFont = Platform.select({
  ios: "Palatino",
  android: "serif",
  default: "serif",
});

type ConversationMessage = {
  id: number;
  speaker: "guest" | "rowan";
  text: string;
};

// Temporary local Rowan V1 so the conversation can be tested end-to-end.
// Later we can replace this one function with the real Rowan intelligence layer.
function buildRowanReply(message: string, history: ConversationMessage[] = []) {
  const raw = message.trim();
  const text = raw.toLowerCase();

  const has = (...phrases: string[]) =>
    phrases.some((phrase) => text.includes(phrase));

  const isLaterTurn =
    history.filter((item) => item.speaker === "guest").length > 0;

  // Rowan V1 principle:
  // understand first, avoid automatic reassurance, and ask one useful question.
  if (
    has("i don't know", "i dont know", "not sure", "confused", "i have no idea")
  ) {
    return isLaterTurn
      ? "That’s okay. You don’t have to force an answer yet. What part of this do you know for sure?"
      : "You don’t have to have the whole thing clear yet. What part of this do you know for sure?";
  }

  if (
    has(
      "my fault",
      "i messed up",
      "i'm a failure",
      "im a failure",
      "i failed",
      "hate myself",
      "i'm terrible",
      "im terrible",
    )
  ) {
    return "I want to be careful not to turn one hard moment into a verdict about you. What actually happened?";
  }

  if (
    has(
      "grief",
      "grieving",
      "died",
      "passed away",
      "lost my",
      "miss them",
      "miss him",
      "miss her",
    )
  ) {
    return "We don’t have to make this into something to fix. What are you missing most right now?";
  }

  if (
    has("anxious", "anxiety", "scared", "afraid", "worried", "panic", "what if")
  ) {
    return "Let’s separate what you know from what your mind is predicting. What do you know for certain right now?";
  }

  if (
    has(
      "overwhelmed",
      "too much",
      "everything",
      "so much",
      "can't handle",
      "cannot handle",
    )
  ) {
    return "There may be several things tangled together here. Which one would give you the most relief if it got a little lighter first?";
  }

  if (
    has(
      "should i",
      "what should i do",
      "decision",
      "choose",
      "choice",
      "decide",
      "either",
    )
  ) {
    return "Before I tell you what I think, what are the two choices you feel most pulled between?";
  }

  if (
    has(
      "husband",
      "wife",
      "boyfriend",
      "girlfriend",
      "partner",
      "daughter",
      "son",
      "mom",
      "mother",
      "dad",
      "father",
      "friend",
      "relationship",
    )
  ) {
    if (
      has(
        "barely talks",
        "not talking",
        "distant",
        "pulling away",
        "ignoring",
        "stopped talking",
      )
    ) {
      return "Has the distance been building gradually, or did something seem to change between you?";
    }

    if (
      has("fight", "argument", "argued", "mad at", "angry at", "upset with")
    ) {
      return "Before we decide who was right, what happened — and what did you need in that moment?";
    }

    return "What do you wish they understood about what this has been like for you?";
  }

  if (has("work", "boss", "job", "client", "coworker", "manager", "deadline")) {
    if (
      has(
        "everyone",
        "against me",
        "hate me",
        "doesn't like me",
        "doesnt like me",
      )
    ) {
      return "Maybe — but I wouldn’t assume that yet. What happened that made it start feeling that way?";
    }

    return "Is the hardest part the work itself, or what this situation is making you feel about how you’re being treated?";
  }

  if (has("sad", "hurt", "lonely", "angry", "frustrated", "disappointed")) {
    return isLaterTurn
      ? "That helps me understand why this is sitting so heavily. What part of it hurts the most?"
      : "What happened that made this feel especially heavy today?";
  }

  if (raw.endsWith("?")) {
    return "I have a thought, but I don’t want to answer too quickly. What feels most important to you about the answer?";
  }

  if (raw.split(/\s+/).length >= 28) {
    return isLaterTurn
      ? "There’s a lot in that, but I don’t think all of it needs solving at once. Which part keeps coming back when your mind gets quiet?"
      : "There’s a lot in that. Before we try to solve it, which part feels most important for me to understand?";
  }

  return isLaterTurn
    ? "Okay. That gives me a clearer picture. What feels like the part we still haven’t named?"
    : "Tell me a little more. What part of this has been hardest to carry?";
}

type LivingRoomArrivalProps = {
  entryThought: string;
  acknowledgement: string;
  invitation: string;
  onArrivalSettled?: () => void;
  onReturnToEntryway: () => void;
};

export default function LivingRoomArrival({
  entryThought,
  acknowledgement,
  invitation,
  onArrivalSettled,
  onReturnToEntryway,
}: LivingRoomArrivalProps) {
  const [conversationStage, setConversationStage] = useState(0);
  const [stationeryReady, setStationeryReady] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [rowanThinking, setRowanThinking] = useState(false);

  const roomDimOpacity = useRef(new Animated.Value(0)).current;
  const stationeryOpacity = useRef(new Animated.Value(0)).current;

  const thoughtOpacity = useRef(new Animated.Value(0)).current;
  const rowanOpacity = useRef(new Animated.Value(0)).current;
  const questionOpacity = useRef(new Animated.Value(0)).current;
  const backOpacity = useRef(new Animated.Value(0)).current;

  const scrollRef = useRef<ScrollView | null>(null);
  const inputRef = useRef<TextInput | null>(null);
  const messagePositions = useRef<Record<number, number>>({});
  const pendingReplyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextMessageId = useRef(1);
  const hasGuestThought = entryThought.trim().length > 0;

  useEffect(() => {
    setConversationStage(0);
    setStationeryReady(false);
    setDraft("");
    setMessages([]);
    setRowanThinking(false);
    nextMessageId.current = 1;

    roomDimOpacity.setValue(0);
    stationeryOpacity.setValue(0);
    thoughtOpacity.setValue(0);
    rowanOpacity.setValue(0);
    questionOpacity.setValue(0);
    backOpacity.setValue(0);

    // Home.tsx has already completed the single gentle camera push.
    // The room simply recedes while the stationery comes forward.
    const revealStationery = Animated.parallel([
      // The room gently recedes...
      Animated.timing(roomDimOpacity, {
        toValue: 0.2,
        duration: 1800,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),

      // Soft but quicker: the page begins appearing almost immediately
      // and finishes before the moment starts to feel stalled.
      Animated.sequence([
        Animated.delay(80),
        Animated.timing(stationeryOpacity, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ]);

    revealStationery.start(({ finished }) => {
      if (!finished) return;

      setStationeryReady(true);

      const textStartTimer = setTimeout(() => {
        if (hasGuestThought) {
          // First, the guest's thought settles onto the page.
          setConversationStage(1);
          Animated.timing(thoughtOpacity, {
            toValue: 1,
            duration: 850,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }).start();

          // Then Rowan responds — close enough to feel conversational,
          // but not so quickly that the two voices blur together.
          const rowanTimer = setTimeout(() => {
            setConversationStage(2);
            Animated.timing(rowanOpacity, {
              toValue: 1,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }).start();
          }, 420);

          const questionTimer = setTimeout(() => {
            setConversationStage(3);
            Animated.timing(questionOpacity, {
              toValue: 1,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }).start(({ finished: done }) => {
              if (done) onArrivalSettled?.();
            });
          }, 980);

          (revealStationery as any).__rowanTimer = rowanTimer;
          (revealStationery as any).__questionTimer = questionTimer;
        } else {
          // "Something else…" was only a doorway into the conversation,
          // so don't print it on the stationery as if the guest said it.
          setConversationStage(2);
          Animated.timing(rowanOpacity, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }).start();

          const questionTimer = setTimeout(() => {
            setConversationStage(3);
            Animated.timing(questionOpacity, {
              toValue: 1,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }).start(({ finished: done }) => {
              if (done) onArrivalSettled?.();
            });
          }, 520);

          (revealStationery as any).__questionTimer = questionTimer;
        }

        Animated.timing(backOpacity, {
          toValue: 1,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }).start();
      }, 90);

      (revealStationery as any).__textStartTimer = textStartTimer;
    });

    return () => {
      revealStationery.stop();

      const textStartTimer = (revealStationery as any).__textStartTimer;
      const rowanTimer = (revealStationery as any).__rowanTimer;
      const questionTimer = (revealStationery as any).__questionTimer;

      if (textStartTimer) clearTimeout(textStartTimer);
      if (rowanTimer) clearTimeout(rowanTimer);
      if (questionTimer) clearTimeout(questionTimer);
      if (pendingReplyTimer.current) {
        clearTimeout(pendingReplyTimer.current);
        pendingReplyTimer.current = null;
      }
    };
  }, [
    acknowledgement,
    backOpacity,
    entryThought,
    hasGuestThought,
    invitation,
    onArrivalSettled,
    questionOpacity,
    roomDimOpacity,
    rowanOpacity,
    stationeryOpacity,
    thoughtOpacity,
  ]);

  const scrollNearMessage = (messageId: number, offset = 24) => {
    const y = messagePositions.current[messageId];
    if (typeof y !== "number") return;

    scrollRef.current?.scrollTo({
      y: Math.max(0, y - offset),
      animated: true,
    });
  };

  const sendMessage = () => {
    const cleaned = draft.trim();
    if (!cleaned || rowanThinking) return;

    const guestMessage: ConversationMessage = {
      id: nextMessageId.current++,
      speaker: "guest",
      text: cleaned,
    };

    setMessages((current) => [...current, guestMessage]);
    setDraft("");
    setRowanThinking(true);

    // Blurring the actual TextInput is more reliable on iPhone than relying
    // on Keyboard.dismiss() alone.
    inputRef.current?.blur();
    Keyboard.dismiss();

    // Once the keyboard is leaving and the message has laid out, keep the
    // guest's full message comfortably in view instead of snapping to the end.
    setTimeout(() => {
      scrollNearMessage(guestMessage.id, 18);
    }, 260);

    pendingReplyTimer.current = setTimeout(() => {
      const rowanMessage: ConversationMessage = {
        id: nextMessageId.current++,
        speaker: "rowan",
        text: buildRowanReply(cleaned, messages),
      };

      setMessages((current) => [...current, rowanMessage]);
      setRowanThinking(false);

      // Bring Rowan into view with enough context above to preserve the
      // feeling of an exchange, rather than replacing the guest's message.
      setTimeout(() => {
        scrollNearMessage(rowanMessage.id, 92);
      }, 300);
    }, 700);
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <Animated.View
        pointerEvents="none"
        style={[styles.roomDim, { opacity: roomDimOpacity }]}
      />

      <View
        style={styles.stationeryWrap}
        pointerEvents={stationeryReady ? "auto" : "none"}
      >
        {/* Fade the physical paper itself, independently from the conversation text. */}
        <Animated.View
          pointerEvents="none"
          style={[styles.paperBase, { opacity: stationeryOpacity }]}
        />

        <Animated.Image
          source={livingRoomStationery}
          resizeMode="contain"
          style={[styles.stationeryImage, { opacity: stationeryOpacity }]}
        />

        <KeyboardAvoidingView
          style={styles.contentLayer}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={8}
        >
          <ScrollView
            ref={scrollRef}
            style={styles.conversationScroll}
            contentContainerStyle={styles.conversationContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === "ios" ? "interactive" : "on-drag"
            }
          >
            {conversationStage >= 1 && hasGuestThought && (
              <Animated.View style={{ opacity: thoughtOpacity }}>
                <Text style={styles.guestThought}>{entryThought}</Text>
              </Animated.View>
            )}

            {conversationStage >= 2 && (
              <Animated.View
                style={[styles.responseBlock, { opacity: rowanOpacity }]}
              >
                <Text style={styles.rowanMessage}>{acknowledgement}</Text>
              </Animated.View>
            )}

            {conversationStage >= 3 && (
              <Animated.View
                style={[styles.responseBlock, { opacity: questionOpacity }]}
              >
                <Text style={styles.rowanMessage}>{invitation}</Text>
              </Animated.View>
            )}

            {messages.map((message) => (
              <View
                key={message.id}
                onLayout={({ nativeEvent }) => {
                  messagePositions.current[message.id] = nativeEvent.layout.y;
                }}
                style={[
                  styles.liveMessage,
                  message.speaker === "guest"
                    ? styles.guestMessageBlock
                    : styles.rowanMessageBlock,
                ]}
              >
                <Text
                  style={
                    message.speaker === "guest"
                      ? styles.guestThought
                      : styles.rowanMessage
                  }
                >
                  {message.text}
                </Text>
              </View>
            ))}

            {rowanThinking && (
              <View style={[styles.liveMessage, styles.rowanMessageBlock]}>
                <Text style={styles.thinkingText}>…</Text>
              </View>
            )}

            <View style={styles.bottomBreathingRoom} />
          </ScrollView>

          {conversationStage >= 3 && stationeryReady && (
            <View style={styles.composerArea}>
              <View style={styles.composer}>
                <TextInput
                  ref={inputRef}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="write here..."
                  placeholderTextColor="rgba(47, 74, 56, 0.42)"
                  multiline
                  style={styles.input}
                  returnKeyType="send"
                  blurOnSubmit={true}
                  onSubmitEditing={sendMessage}
                />

                <Pressable
                  onPress={sendMessage}
                  disabled={!draft.trim() || rowanThinking}
                  style={({ pressed }) => [
                    styles.sendButton,
                    (!draft.trim() || rowanThinking) &&
                      styles.sendButtonDisabled,
                    pressed && draft.trim() && !rowanThinking
                      ? styles.sendButtonPressed
                      : null,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Send message"
                >
                  <Text style={styles.sendButtonText}>send</Text>
                </Pressable>
              </View>
            </View>
          )}
        </KeyboardAvoidingView>
      </View>

      {stationeryReady && (
        <Animated.View
          style={[styles.backButtonWrap, { opacity: backOpacity }]}
        >
          <Pressable
            onPress={onReturnToEntryway}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Return to the entryway"
          >
            <Text style={styles.backButtonText}>back to the entryway</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  roomDim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#2E2B27",
  },

  // Framed like a physical page; the Living Room remains visible around it.
  stationeryWrap: {
    width: "90%",
    aspectRatio: 1179 / 1536,
    maxHeight: "88%",
    alignItems: "center",
    justifyContent: "center",
  },

  paperBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#F4EBDD",
  },

  stationeryImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },

  contentLayer: {
    position: "absolute",
    top: "9.5%",
    bottom: "7%",
    left: "10%",
    right: "10%",
    overflow: "hidden",
  },

  conversationScroll: {
    flex: 1,
    width: "100%",
  },

  conversationContent: {
    paddingTop: 4,
    paddingHorizontal: 2,
    paddingBottom: 26,
  },

  guestThought: {
    color: "#2F4A38",
    fontFamily: guestFont,
    fontSize: 12,
    lineHeight: 18,
  },

  responseBlock: {
    marginTop: 16,
  },

  rowanMessage: {
    color: "#56514C",
    fontFamily: rowanFont,
    fontSize: 12,
    lineHeight: 18,
  },

  liveMessage: {
    marginTop: 16,
  },

  guestMessageBlock: {
    paddingRight: 8,
  },

  rowanMessageBlock: {
    paddingLeft: 6,
  },

  thinkingText: {
    color: "#56514C",
    fontFamily: rowanFont,
    fontSize: 16,
    lineHeight: 18,
  },

  composerArea: {
    width: "100%",
    paddingTop: 8,
    paddingBottom: 5,
    backgroundColor: "rgba(244, 235, 221, 0.98)",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(86, 81, 76, 0.18)",
  },

  composer: {
    width: "100%",
    minHeight: 50,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingBottom: 3,
  },

  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 86,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(47, 74, 56, 0.30)",
    backgroundColor: "rgba(255, 252, 246, 0.68)",
    color: "#2F4A38",
    fontFamily: guestFont,
    fontSize: 12,
    lineHeight: 18,
  },

  sendButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "rgba(47, 74, 56, 0.90)",
  },

  sendButtonDisabled: {
    opacity: 0.36,
  },

  sendButtonPressed: {
    opacity: 0.72,
  },

  sendButtonText: {
    color: "#F7F2E8",
    fontFamily: rowanFont,
    fontSize: 11,
    letterSpacing: 0.4,
  },

  unpackLink: {
    alignSelf: "center",
    paddingHorizontal: 14,
    paddingVertical: 5,
  },

  unpackLinkPressed: {
    opacity: 0.58,
  },

  unpackLinkText: {
    color: "rgba(47, 74, 56, 0.78)",
    fontFamily: guestFont,
    fontSize: 11.5,
    textDecorationLine: "underline",
  },

  bottomBreathingRoom: {
    height: 24,
  },

  backButtonWrap: {
    position: "absolute",
    top: 58,
    left: 18,
    zIndex: 60,
  },

  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(244, 235, 221, 0.62)",
    backgroundColor: "rgba(43, 47, 39, 0.58)",
  },

  backButtonText: {
    color: "#F5EFE5",
    fontFamily: guestFont,
    fontSize: 11.5,
  },
});