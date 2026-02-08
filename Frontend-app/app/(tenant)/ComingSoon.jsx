/*
Overview:
- Simple placeholder screen for features not yet available in the MVP.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
*/

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import HeaderBack from "components/HeaderBack";

export default function ComingSoon() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}> 
      <HeaderBack onPress={() => router.back()} />

      <View style={styles.content}>
        <View style={[styles.iconCircle, { backgroundColor: colors.inputBackground }]}> 
          <Ionicons name="time-outline" size={48} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.textDark }]}>Coming Soon</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>The feature is being built and will be available in the next update.</Text>

        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={() => router.back()}
        >
          <Text style={styles.primaryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 28,
  },
  primaryButton: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
