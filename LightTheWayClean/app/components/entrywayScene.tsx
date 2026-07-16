import React from "react";
import { Image, StyleSheet, View } from "react-native";

export default function EntrywayScene() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/entryway.jpeg")}
        style={styles.image}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  image: {
    flex: 1,
    width: undefined,
    height: undefined,
  },
});