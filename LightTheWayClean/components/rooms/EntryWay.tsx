import React from "react";
import { Animated, Image, StyleSheet } from "react-native";

type EntrywayProps = {
  entrywayOpacity: any;
  entrywayTranslateX: any;
  entrywayTranslateY: any;
  entrywayScale: any;
  entrywayImage: any;
};

export default function Entryway({
  entrywayOpacity,
  entrywayTranslateX,
  entrywayTranslateY,
  entrywayScale,
  entrywayImage,
}: EntrywayProps) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.scene,
        {
          opacity: entrywayOpacity,
          transform: [
            { translateX: entrywayTranslateX },
            { translateY: entrywayTranslateY },
            { scale: entrywayScale },
          ],
        },
      ]}
    >
      <Image
        source={entrywayImage}
        style={styles.fullScreenImage}
        resizeMode="cover"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scene: {
    ...StyleSheet.absoluteFillObject,
  },
  fullScreenImage: {
    width: "100%",
    height: "100%",
  },
});