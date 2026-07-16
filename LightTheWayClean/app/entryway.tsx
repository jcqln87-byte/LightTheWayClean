import React from "react";
import {
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function Entryway() {
  return (
    <View style={styles.screen}>
      <StatusBar hidden />

      <View style={styles.content}>
        <Text style={styles.title}>
          Oh, hello.
        </Text>

        <Text style={styles.subtitle}>
          I'm glad you're here.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#ECE5D8",
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    alignItems: "center",
    paddingHorizontal: 30,
  },

  title: {
    fontSize: 30,
    fontWeight: "300",
    color: "#5A564C",
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 18,
    color: "#7B766A",
    textAlign: "center",
  },
});