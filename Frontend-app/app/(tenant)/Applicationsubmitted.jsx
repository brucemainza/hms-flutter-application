import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";

export default function ApplicationSubmitted() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const handleContinueExploring = () => {
    // Navigate back to search page or main screen
    router.push("/Search");
  };

  const handleClose = () => {
    // Navigate back to previous screen or main screen
    router.push("/Search");
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom, backgroundColor: colors.background }]}>
      {/* Close Button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={handleClose}
        >
          <Ionicons name="close" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Title */}
        <Text style={[styles.title, { color: colors.textDark }]}>Application Submitted!</Text>

        {/* Icon Placeholder */}
        <View style={styles.iconPlaceholder}>
          <Ionicons name="checkmark-circle-outline" size={80} color={colors.textMuted} />
        </View>

        {/* Description Text */}
        <Text style={[styles.description, { color: colors.textMuted }]}>
          We've sent your application to the hostel Landlord. You'll be notified once your status is updated. Meanwhile, feel free to continue exploring other options.
        </Text>

        {/* Continue Button */}
        <TouchableOpacity 
          style={[styles.continueButton, { backgroundColor: colors.primary }]}
          onPress={handleContinueExploring}
        >
          <Text style={styles.continueButtonText}>Continue Exploring</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 40,
  },
  iconPlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  continueButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
