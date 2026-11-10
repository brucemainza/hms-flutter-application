// components/HeaderBack.jsx
import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

/**
 * HeaderBack
 * - Adaptive icon for dark/light mode
 * - Uses theme colors
 * - Props: onPress (function)
 */
export default function HeaderBack({ onPress = () => {} }) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPress}
        style={[styles.touch, { backgroundColor: colors.card }]}
        accessibilityLabel="Back"
      >
        <Ionicons
          name="chevron-back"
          size={28}
          color={colors.textDark} // adapts automatically
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 80,
    justifyContent: "flex-end",
    paddingLeft: 8,
  },
  touch: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 18,
  },
});
