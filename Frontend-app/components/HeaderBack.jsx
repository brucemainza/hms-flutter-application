// components/HeaderBack.jsx
import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";

export default function HeaderBack({ onPress = () => {}, close = false }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPress} style={styles.touch}>
        <Text style={styles.icon}>{close ? "✕" : "‹"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 72, // Increased height
    justifyContent: "flex-end", // Lower the button
    paddingLeft: 8,
    paddingBottom: 8, // Lower the button
  },
  touch: {
    width: 48, // Bigger touch area
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    // backgroundColor: "#F3F4F6", // Removed grey background
  },
  icon: {
    fontSize: 44, // Enlarged icon size
    color: "#111827",
    fontWeight: "bold",
    lineHeight: 44,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-end", // Lower items
    paddingTop: 12,
    paddingHorizontal: 0,
    marginBottom: 8,
    justifyContent: "flex-start",
    height: 72, // Match HeaderBack height
  },
});
