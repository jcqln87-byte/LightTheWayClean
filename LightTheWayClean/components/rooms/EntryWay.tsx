import React from "react";
import { Animated, Image, Pressable, StyleSheet } from "react-native";

type EntrywayProps = {
  entrywayOpacity: any;
  entrywayTranslateX: any;
  entrywayTranslateY: any;
  entrywayScale: any;
  entrywayImage: any;
  trayEnabled?: boolean;
  onOpenUnpack?: () => void;
};

export default function Entryway({
  entrywayOpacity,
  entrywayTranslateX,
  entrywayTranslateY,
  entrywayScale,
  entrywayImage,
  trayEnabled = false,
  onOpenUnpack,
}: EntrywayProps) {
  return (
    <Animated.View
      pointerEvents={trayEnabled ? "box-none" : "none"}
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

      {trayEnabled && onOpenUnpack && (
        <Pressable
          onPress={onOpenUnpack}
          hitSlop={8}
          style={({ pressed }) => [
            styles.trayHotspot,
            pressed && styles.trayHotspotPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Open Unpack"
          accessibilityHint="Use the paper in the catch-all tray to set down what is on your mind"
        />
      )}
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
  trayHotspot: {
    position: "absolute",
    left: "5%",
    top: "49%",
    width: "28%",
    height: "6%",
    borderRadius: 24,
    zIndex: 20,
  },
  trayHotspotPressed: {
    backgroundColor: "rgba(241, 235, 218, 0.10)",
  },
});