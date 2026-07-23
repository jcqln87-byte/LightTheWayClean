import React from "react";
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

const porchImage = require("../../assets/images/Front_Porch_01.jpeg");

const cursiveFont = Platform.select({
  ios: "Snell Roundhand",
  android: "cursive",
  default: "cursive",
});

const sageText = "#F1F6ED";

type FrontPorchProps = {
  porchFinished: boolean;
  porchOpacity: Animated.Value;
  porchTranslateX: Animated.Value;
  porchTranslateY: Animated.Value;
  porchScale: Animated.Value;
  helloOpacity: Animated.Value;
  invitationOpacity: Animated.Value;
};

export default function FrontPorch({
  porchFinished,
  porchOpacity,
  porchTranslateX,
  porchTranslateY,
  porchScale,
  helloOpacity,
  invitationOpacity,
}: FrontPorchProps) {
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.scene,
          {
            opacity: porchOpacity,
            transform: [
              { translateX: porchTranslateX },
              { translateY: porchTranslateY },
              { scale: porchScale },
            ],
          },
        ]}
      >
        <Image
          source={porchImage}
          style={styles.fullScreenImage}
          resizeMode="cover"
        />
      </Animated.View>

      {!porchFinished && (
        <View pointerEvents="none" style={styles.wordsContainer}>
          <Animated.Text
            style={[styles.primaryText, { opacity: helloOpacity }]}
          >
            oh, hello.
          </Animated.Text>

          <Animated.View
            style={[
              styles.invitationContainer,
              { opacity: invitationOpacity },
            ]}
          >
            <Text style={styles.invitationText}>
              I’m glad you stopped by.
            </Text>

            <Text style={styles.smallText}>
              Tap the door to come in.
            </Text>
          </Animated.View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  scene: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  fullScreenImage: {
    width,
    height,
  },
  wordsContainer: {
    position: "absolute",
    bottom: 64,
    left: 28,
    right: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    position: "absolute",
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 38,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 9,
  },
  invitationContainer: {
    alignItems: "center",
  },
  invitationText: {
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 31,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 9,
  },
  smallText: {
    color: sageText,
    fontFamily: cursiveFont,
    fontSize: 23,
    marginTop: 8,
    textAlign: "center",
    textShadowColor: "rgba(14, 20, 13, 1)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
});