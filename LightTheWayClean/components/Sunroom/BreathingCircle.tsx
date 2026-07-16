import React, { useRef, useState } from "react";
import {
    Animated,
    Easing,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const cursiveFont = Platform.select({
  ios: "Snell Roundhand",
  android: "cursive",
  default: "cursive",
});

type BreathingPhase =
  | "ready"
  | "inhale"
  | "hold"
  | "exhale"
  | "complete";

type BreathingCircleProps = {
  onClose: () => void;
};

export default function BreathingCircle({
  onClose,
}: BreathingCircleProps) {
  const [phase, setPhase] = useState<BreathingPhase>("ready");
  const [active, setActive] = useState(false);

  const circleScale = useRef(new Animated.Value(0.72)).current;
  const circleOpacity = useRef(new Animated.Value(0.72)).current;
  const running = useRef(false);

  const runCycle = () => {
    if (!running.current) return;

    setPhase("inhale");

    Animated.timing(circleScale, {
      toValue: 1.18,
      duration: 4000,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || !running.current) return;

      setPhase("hold");

      Animated.delay(2000).start(() => {
        if (!running.current) return;

        setPhase("exhale");

        Animated.timing(circleScale, {
          toValue: 0.72,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }).start(({ finished: exhaleFinished }) => {
          if (!exhaleFinished || !running.current) return;

          runCycle();
        });
      });
    });
  };

  const startBreathing = () => {
    running.current = true;
    setActive(true);
    setPhase("inhale");
    circleScale.setValue(0.72);

    Animated.timing(circleOpacity, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    runCycle();
  };

  const stopBreathing = () => {
    running.current = false;
    circleScale.stopAnimation();
    setActive(false);
    setPhase("complete");
  };

  const closeExperience = () => {
    running.current = false;
    circleScale.stopAnimation();
    onClose();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Breathe</Text>

      <Text style={styles.intro}>
        Follow the light. Nothing else needs your attention right now.
      </Text>

      <View style={styles.circleStage}>
        <Animated.View
          style={[
            styles.glow,
            {
              opacity: circleOpacity,
              transform: [{ scale: circleScale }],
            },
          ]}
        >
          <View style={styles.circleInner}>
            <Text style={styles.phaseText}>
              {phase === "ready"
                ? "begin when you’re ready"
                : phase === "inhale"
                  ? "breathe in"
                  : phase === "hold"
                    ? "hold gently"
                    : phase === "exhale"
                      ? "breathe out"
                      : "stay here a moment"}
            </Text>
          </View>
        </Animated.View>
      </View>

      {!active && phase !== "complete" && (
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={startBreathing}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>begin breathing</Text>
        </TouchableOpacity>
      )}

      {active && (
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={stopBreathing}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryButtonText}>
            let this be enough
          </Text>
        </TouchableOpacity>
      )}

      {phase === "complete" && (
        <>
          <Text style={styles.closingText}>
            Take this steadiness with you.
          </Text>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={startBreathing}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>
              breathe again
            </Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={closeExperience}
        style={styles.textButton}
      >
        <Text style={styles.textButtonText}>
          choose another quiet moment
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 410,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    paddingHorizontal: 18,
  },

  title: {
    color: "#F4F7F0",
    fontFamily: cursiveFont,
    fontSize: 31,
    lineHeight: 38,
    textAlign: "center",
    textShadowColor: "rgba(22, 28, 20, 0.82)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 7,
  },

  intro: {
    color: "#F4F7F0",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 18,
    textShadowColor: "rgba(22, 28, 20, 0.76)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },

  circleStage: {
    height: 300,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  glow: {
    width: 174,
    height: 174,
    borderRadius: 87,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(247, 247, 232, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 244, 0.76)",
    shadowColor: "#FFFDEB",
    shadowOpacity: 0.64,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 0 },
    elevation: 9,
  },

  circleInner: {
    width: 132,
    height: 132,
    borderRadius: 66,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(250, 249, 237, 0.52)",
  },

  phaseText: {
    color: "#4E5749",
    fontFamily: cursiveFont,
    fontSize: 20,
    lineHeight: 27,
    textAlign: "center",
    paddingHorizontal: 15,
  },

  primaryButton: {
    width: "86%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: "rgba(241, 246, 237, 0.92)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.72)",
  },

  primaryButtonText: {
    color: "#4A5446",
    fontFamily: cursiveFont,
    fontSize: 19,
    textAlign: "center",
  },

  secondaryButton: {
    width: "82%",
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: 17,
    backgroundColor: "rgba(225, 236, 217, 0.78)",
    borderWidth: 1,
    borderColor: "rgba(241, 246, 237, 0.62)",
  },

  secondaryButtonText: {
    color: "#4A5446",
    fontFamily: cursiveFont,
    fontSize: 18,
    textAlign: "center",
  },

  closingText: {
    color: "#F4F7F0",
    fontFamily: cursiveFont,
    fontSize: 22,
    lineHeight: 29,
    textAlign: "center",
    marginTop: 2,
    marginBottom: 12,
    textShadowColor: "rgba(22, 28, 20, 0.78)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },

  textButton: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 10,
  },

  textButtonText: {
    color: "#F4F7F0",
    fontFamily: cursiveFont,
    fontSize: 16,
    textAlign: "center",
    textDecorationLine: "underline",
    textShadowColor: "rgba(22, 28, 20, 0.78)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
});