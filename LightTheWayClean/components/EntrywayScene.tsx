import { Image, StyleSheet, View } from "react-native";

export default function EntrywayScene() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/entryway.jpg")}
        style={styles.image}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});