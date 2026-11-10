// components/UploadBox.jsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Colors from "../constants/colors";

export default function UploadBox({ onPressTake = () => {}, label = "Tap to Upload Photo\nor", buttonText = "Take Picture" }) {
  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.small}>Upload Profile Picture</Text>
        <Text style={styles.tap}>{label}</Text>
        <TouchableOpacity style={styles.button} onPress={onPressTake}>
          <Text style={styles.btnText}>{buttonText}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 14,
    backgroundColor: "#F9FAFB",
    marginBottom: 16
  },
  inner: {
    alignItems: "center"
  },
  small: {
    fontSize: 12,
    color: Colors.textMuted,
    alignSelf: "flex-start",
    marginBottom: 8
  },
  tap: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    marginBottom: 10
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  btnText: {
    color: "#fff",
    fontWeight: "600"
  }
});
