// components/InputField.jsx
import React from "react";
import { View, TextInput, StyleSheet, Text } from "react-native";
import Colors from "../constants/colors";

export default function InputField({ placeholder = "", value, onChangeText, multiline = false }) {
  return (
    <View style={styles.wrap}>
      <TextInput
        style={[styles.input, multiline && { height: 90 }]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        placeholderTextColor={Colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#FFFFFF"
  }
});
