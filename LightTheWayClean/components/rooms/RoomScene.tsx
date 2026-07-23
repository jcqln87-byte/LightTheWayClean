import React from "react";
import { Animated, Image, StyleSheet } from "react-native";

type RoomSceneProps = {
  roomOpacity: any;
  roomScale: any;
  roomImage: any;
};

export default function RoomScene({
  roomOpacity,
  roomScale,
  roomImage,
}: RoomSceneProps) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.scene,
        {
          opacity: roomOpacity,
          transform: [{ scale: roomScale }],
        },
      ]}
    >
      <Image
        source={roomImage}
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