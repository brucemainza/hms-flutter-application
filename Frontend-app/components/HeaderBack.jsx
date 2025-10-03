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
    height: 60, // Slightly reduced height
    justifyContent: "flex-end",
    paddingLeft: 8,
    paddingBottom: 0, // Lower the button a bit
  },
  touch: {
    width: 36, // Slightly reduced size
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 18,
  },
  icon: {
    fontSize: 32, // Slightly reduced icon size
    color: "#111827",
    fontWeight: "bold",
    lineHeight: 32,
  },
});
