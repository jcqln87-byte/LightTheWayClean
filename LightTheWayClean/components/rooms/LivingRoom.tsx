import React from "react";
import {
  Animated,
  Keyboard,
  ScrollView,
  StyleProp,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

type UnpackScope = "mind" | "day" | "week";

type Room = "mainroom" | "sunroom" | "kitchen" | "bedroom" | "bathroom";

type WisdomSafetyLevel = "standard" | "supportive" | "urgent";

type UnpackPlan = {
  acknowledgement: string;
  reflection: string;
  carry: string[];
  canWait: string[];
  firstStep: string;
  reasoning: string;
  connectedThemes: string[];
  supportiveNote?: string;
  suggestedRoom?: Room;
  safetyLevel: WisdomSafetyLevel;
};

type LivingRoomStyles = {
  livingRoomResponseCard: StyleProp<ViewStyle>;
  livingRoomResponseTitle: StyleProp<TextStyle>;
  livingRoomResponseText: StyleProp<TextStyle>;
  adviceTextInput: StyleProp<TextStyle>;
  livingRoomPrimaryButton: StyleProp<ViewStyle>;
  unpackDisabledButton: StyleProp<ViewStyle>;
  livingRoomPrimaryButtonText: StyleProp<TextStyle>;
  livingRoomTextButton: StyleProp<ViewStyle>;
  livingRoomTextButtonText: StyleProp<TextStyle>;
  livingRoomMenuCard: StyleProp<ViewStyle>;
  livingRoomMenuTitle: StyleProp<TextStyle>;
  livingRoomFeatureCard: StyleProp<ViewStyle>;
  livingRoomFeatureTitle: StyleProp<TextStyle>;
  livingRoomFeatureText: StyleProp<TextStyle>;
  livingRoomComingSoonCard: StyleProp<ViewStyle>;
  livingRoomComingSoonTitle: StyleProp<TextStyle>;
  livingRoomComingSoonText: StyleProp<TextStyle>;
  unpackScopeCard: StyleProp<ViewStyle>;
  unpackTitle: StyleProp<TextStyle>;
  unpackIntro: StyleProp<TextStyle>;
  unpackScopeOption: StyleProp<ViewStyle>;
  unpackScopeTitle: StyleProp<TextStyle>;
  unpackScopeText: StyleProp<TextStyle>;
  unpackWritingCard: StyleProp<ViewStyle>;
  unpackWritingPrompt: StyleProp<TextStyle>;
  unpackTextInput: StyleProp<TextStyle>;
  unpackSortingCard: StyleProp<ViewStyle>;
  unpackSortingTitle: StyleProp<TextStyle>;
  unpackSortingText: StyleProp<TextStyle>;
  unpackPlanShell: StyleProp<ViewStyle>;
  unpackPlanContent: StyleProp<ViewStyle>;
  unpackPlanTitle: StyleProp<TextStyle>;
  unpackAcknowledgement: StyleProp<TextStyle>;
  unpackReflection: StyleProp<TextStyle>;
  unpackThemesCard: StyleProp<ViewStyle>;
  unpackThemesTitle: StyleProp<TextStyle>;
  unpackThemesText: StyleProp<TextStyle>;
  unpackCarryCard: StyleProp<ViewStyle>;
  unpackCarryTitle: StyleProp<TextStyle>;
  unpackPlanItem: StyleProp<TextStyle>;
  unpackReasoningCard: StyleProp<ViewStyle>;
  unpackReasoningTitle: StyleProp<TextStyle>;
  unpackReasoningText: StyleProp<TextStyle>;
  unpackSupportCard: StyleProp<ViewStyle>;
  unpackSupportText: StyleProp<TextStyle>;
  unpackWaitCard: StyleProp<ViewStyle>;
  unpackWaitTitle: StyleProp<TextStyle>;
  unpackWaitItem: StyleProp<TextStyle>;
  unpackFirstStepCard: StyleProp<ViewStyle>;
  unpackFirstStepTitle: StyleProp<TextStyle>;
  unpackFirstStepText: StyleProp<TextStyle>;
  unpackRoomSuggestionCard: StyleProp<ViewStyle>;
  unpackRoomSuggestionTitle: StyleProp<TextStyle>;
  unpackRoomSuggestionText: StyleProp<TextStyle>;
};

type LivingRoomProps = {
  livingRoomStage: string;
  styles: LivingRoomStyles;
  mainRoomResponseOpacity: Animated.Value;
  mainRoomMenuOpacity: Animated.Value;
  adviceMessage: string;
  adviceReflection: string;
  setAdviceMessage: (value: string) => void;
  respondToAdvice: () => void;
  onKeepTalking: () => void;
  showLivingRoomMenu: () => void;
  openUnpack: () => void;
  openAdvice: () => void;
  unpackOpacity: Animated.Value;
  chooseUnpackScope: (scope: UnpackScope) => void;
  returnToLivingRoomMenu: () => void;
  unpackScope: UnpackScope | null;
  mainRoomMessage: string;
  setMainRoomMessage: (value: string) => void;
  createUnpackPlan: () => void;
  returnToUnpackScope: () => void;
  unpackPlan: UnpackPlan | null;
  onOpenSuggestedRoom: (room: Room) => void;
};

export default function LivingRoom({
  livingRoomStage,
  styles,
  mainRoomResponseOpacity,
  mainRoomMenuOpacity,
  adviceMessage,
  adviceReflection,
  setAdviceMessage,
  respondToAdvice,
  onKeepTalking,
  showLivingRoomMenu,
  openUnpack,
  openAdvice,
  unpackOpacity,
  chooseUnpackScope,
  returnToLivingRoomMenu,
  unpackScope,
  mainRoomMessage,
  setMainRoomMessage,
  createUnpackPlan,
  returnToUnpackScope,
  unpackPlan,
  onOpenSuggestedRoom,
}: LivingRoomProps) {
  const unpackArrivalTransform = {
    transform: [
      {
        translateY: unpackOpacity.interpolate({
          inputRange: [0, 1],
          outputRange: [7, 0],
        }),
      },
      {
        scale: unpackOpacity.interpolate({
          inputRange: [0, 1],
          outputRange: [0.992, 1],
        }),
      },
    ],
  };

  return (
    <View>
      {livingRoomStage === "menu" && (
        <Animated.View
          style={[styles.livingRoomMenuCard, { opacity: mainRoomMenuOpacity }]}
        >
          <Text style={styles.livingRoomMenuTitle}>
            What would feel most helpful right now?
          </Text>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={openUnpack}
            style={styles.livingRoomFeatureCard}
          >
            <Text style={styles.livingRoomFeatureTitle}>Unpack</Text>
            <Text style={styles.livingRoomFeatureText}>
              Organize your mind, day, or week and leave with a doable plan.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={openAdvice}
            style={styles.livingRoomComingSoonCard}
          >
            <Text style={styles.livingRoomComingSoonTitle}>
              Talk it through
            </Text>
            <Text style={styles.livingRoomComingSoonText}>
              Stay with one situation and gently work through it.
            </Text>
          </TouchableOpacity>

          <View style={styles.livingRoomComingSoonCard}>
            <Text style={styles.livingRoomComingSoonTitle}>
              Find the next small step
            </Text>
            <Text style={styles.livingRoomComingSoonText}>
              Turn one concern into a clear place to begin.
            </Text>
          </View>
        </Animated.View>
      )}

      {livingRoomStage === "unpackScope" && (
        <Animated.View
          style={[
            styles.unpackScopeCard,
            { opacity: unpackOpacity },
            unpackArrivalTransform,
          ]}
        >
          <Text style={styles.unpackTitle}>Unpack</Text>
          <Text style={styles.unpackIntro}>
            You don’t have to organize it first.
          </Text>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => chooseUnpackScope("mind")}
            style={styles.unpackScopeOption}
          >
            <Text style={styles.unpackScopeTitle}>My Mind</Text>
            <Text style={styles.unpackScopeText}>Clear some mental space.</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => chooseUnpackScope("day")}
            style={styles.unpackScopeOption}
          >
            <Text style={styles.unpackScopeTitle}>My Day</Text>
            <Text style={styles.unpackScopeText}>
              Sort out what needs your attention today.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => chooseUnpackScope("week")}
            style={styles.unpackScopeOption}
          >
            <Text style={styles.unpackScopeTitle}>My Week</Text>
            <Text style={styles.unpackScopeText}>
              See what matters now—and what can wait.
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {livingRoomStage === "unpackWriting" && unpackScope && (
        <Animated.View
          style={[
            styles.unpackWritingCard,
            { opacity: unpackOpacity },
            unpackArrivalTransform,
          ]}
        >
          <Text style={styles.unpackTitle}>Set it down here.</Text>

          <Text style={styles.unpackWritingPrompt}>
            Tasks, worries, reminders, unfinished thoughts—whatever is taking up
            space.
          </Text>

          <TextInput
            value={mainRoomMessage}
            onChangeText={setMainRoomMessage}
            placeholder="start anywhere..."
            placeholderTextColor="rgba(86, 76, 65, 0.46)"
            multiline
            returnKeyType="done"
            blurOnSubmit
            onSubmitEditing={Keyboard.dismiss}
            maxLength={2600}
            textAlignVertical="top"
            style={styles.unpackTextInput}
          />

          <Text style={styles.unpackIntro}>Messy is completely okay.</Text>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={createUnpackPlan}
            disabled={!mainRoomMessage.trim()}
            style={[
              styles.livingRoomPrimaryButton,
              !mainRoomMessage.trim() && styles.unpackDisabledButton,
            ]}
          >
            <Text style={styles.livingRoomPrimaryButtonText}>
              Help me sort this
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={returnToUnpackScope}
            style={styles.livingRoomTextButton}
          >
            <Text style={styles.livingRoomTextButtonText}>
              choose a different kind of unpack
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {livingRoomStage === "unpackSorting" && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.unpackSortingCard,
            { opacity: unpackOpacity },
            unpackArrivalTransform,
          ]}
        >
          <Text style={styles.unpackSortingTitle}>I’ve got it.</Text>
          <Text style={styles.unpackSortingText}>
            Let me find a gentle place to begin.
          </Text>
        </Animated.View>
      )}

      {livingRoomStage === "unpackPlan" && unpackPlan && unpackScope && (
        <Animated.View
          style={[
            styles.unpackPlanShell,
            { opacity: unpackOpacity },
            unpackArrivalTransform,
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.unpackPlanContent}
          >
            <Text
              adjustsFontSizeToFit
              maxFontSizeMultiplier={1.15}
              minimumFontScale={0.78}
              numberOfLines={2}
              style={styles.unpackPlanTitle}
            >
              Here’s your way forward
            </Text>

            <View style={styles.unpackFirstStepCard}>
              <Text
                maxFontSizeMultiplier={1.15}
                style={styles.unpackFirstStepTitle}
              >
                Start here
              </Text>
              <Text
                maxFontSizeMultiplier={1.15}
                style={styles.unpackFirstStepText}
              >
                {unpackPlan.firstStep}
              </Text>
            </View>

            <View style={styles.unpackCarryCard}>
              <Text
                maxFontSizeMultiplier={1.15}
                style={styles.unpackCarryTitle}
              >
                Keep in front of you
              </Text>

              {unpackPlan.carry.map((item, index) => (
                <Text
                  key={`carry-${index}`}
                  maxFontSizeMultiplier={1.15}
                  style={styles.unpackPlanItem}
                >
                  {index + 1}. {item}
                </Text>
              ))}
            </View>

            {unpackPlan.canWait.length > 0 && (
              <View style={styles.unpackWaitCard}>
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={styles.unpackWaitTitle}
                >
                  This can wait
                </Text>
                {unpackPlan.canWait.map((item, index) => (
                  <Text
                    key={`wait-${index}`}
                    maxFontSizeMultiplier={1.15}
                    style={styles.unpackWaitItem}
                  >
                    • {item}
                  </Text>
                ))}
              </View>
            )}

            <View style={styles.unpackReasoningCard}>
              <Text
                maxFontSizeMultiplier={1.15}
                style={styles.unpackReasoningTitle}
              >
                What I noticed
              </Text>
              <Text
                maxFontSizeMultiplier={1.15}
                style={styles.unpackAcknowledgement}
              >
                {unpackPlan.acknowledgement}
              </Text>
              <Text
                maxFontSizeMultiplier={1.15}
                style={styles.unpackReflection}
              >
                {unpackPlan.reflection}
              </Text>
            </View>

            {unpackPlan.supportiveNote && (
              <View style={styles.unpackSupportCard}>
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={styles.unpackSupportText}
                >
                  {unpackPlan.supportiveNote}
                </Text>
              </View>
            )}

            {unpackPlan.suggestedRoom &&
              unpackPlan.safetyLevel !== "urgent" && (
                <TouchableOpacity
                  activeOpacity={0.82}
                  accessibilityRole="button"
                  accessibilityLabel={`Go to the ${unpackPlan.suggestedRoom}`}
                  onPress={() =>
                    onOpenSuggestedRoom(unpackPlan.suggestedRoom as Room)
                  }
                  style={styles.unpackRoomSuggestionCard}
                >
                  <Text
                    maxFontSizeMultiplier={1.15}
                    style={styles.unpackRoomSuggestionTitle}
                  >
                    When you’re ready
                  </Text>
                  <Text
                    maxFontSizeMultiplier={1.15}
                    style={styles.unpackRoomSuggestionText}
                  >
                    {unpackPlan.suggestedRoom === "kitchen"
                      ? "The Kitchen may help make nourishment feel a little easier."
                      : unpackPlan.suggestedRoom === "bedroom"
                        ? "The Bedroom may help your mind and body settle."
                        : unpackPlan.suggestedRoom === "bathroom"
                          ? "The Bathroom may offer a gentle place for some care."
                          : unpackPlan.suggestedRoom === "mainroom"
                            ? "The Living Room is here if you want to talk it through."
                            : "The Sunroom may give you a little more room to breathe."}
                  </Text>
                  <Text
                    maxFontSizeMultiplier={1.15}
                    style={styles.unpackRoomSuggestionText}
                  >
                    tap to go there
                  </Text>
                </TouchableOpacity>
              )}

            <TouchableOpacity
              activeOpacity={0.82}
              onPress={returnToLivingRoomMenu}
              style={styles.livingRoomPrimaryButton}
            >
              <Text style={styles.livingRoomPrimaryButtonText}>
                Leave the rest here for now
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      )}

      {livingRoomStage === "advice" && (
        <Animated.View
          style={[
            styles.livingRoomResponseCard,
            { opacity: mainRoomResponseOpacity },
          ]}
        >
          <Text style={styles.livingRoomResponseTitle}>
            What’s on your mind?
          </Text>

          <Text style={styles.livingRoomResponseText}>
            You don’t have to explain it perfectly. Start wherever it feels
            easiest.
          </Text>

          <TextInput
            value={adviceMessage}
            onChangeText={setAdviceMessage}
            placeholder="tell me what’s been weighing on you..."
            placeholderTextColor="rgba(86, 76, 65, 0.48)"
            multiline
            maxLength={1800}
            textAlignVertical="top"
            style={styles.adviceTextInput}
          />

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={respondToAdvice}
            disabled={!adviceMessage.trim()}
            style={[
              styles.livingRoomPrimaryButton,
              !adviceMessage.trim() && styles.unpackDisabledButton,
            ]}
          >
            <Text style={styles.livingRoomPrimaryButtonText}>
              Help me think this through
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={showLivingRoomMenu}
            style={styles.livingRoomTextButton}
          >
            <Text style={styles.livingRoomTextButtonText}>
              choose something else
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {livingRoomStage === "adviceResponse" && (
        <Animated.View
          style={[
            styles.livingRoomResponseCard,
            { opacity: mainRoomResponseOpacity },
          ]}
        >
          <Text style={styles.livingRoomResponseTitle}>
            Thank you for trusting me with this.
          </Text>

          <Text style={styles.livingRoomResponseText}>{adviceReflection}</Text>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={onKeepTalking}
            style={styles.livingRoomPrimaryButton}
          >
            <Text style={styles.livingRoomPrimaryButtonText}>Keep talking</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={showLivingRoomMenu}
            style={styles.livingRoomTextButton}
          >
            <Text style={styles.livingRoomTextButtonText}>
              choose another way to begin
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {livingRoomStage === "celebration" && (
        <Animated.View
          style={[
            styles.livingRoomResponseCard,
            { opacity: mainRoomResponseOpacity },
          ]}
        >
          <Text style={styles.livingRoomResponseTitle}>
            Tell me the good news.
          </Text>
          <Text style={styles.livingRoomResponseText}>
            This deserves a little room of its own.
          </Text>

          <TextInput
            value={adviceMessage}
            onChangeText={setAdviceMessage}
            placeholder="what would you like to celebrate?"
            placeholderTextColor="rgba(86, 76, 65, 0.48)"
            multiline
            maxLength={1200}
            textAlignVertical="top"
            style={styles.adviceTextInput}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={showLivingRoomMenu}
            style={styles.livingRoomTextButton}
          >
            <Text style={styles.livingRoomTextButtonText}>
              choose something else
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
}