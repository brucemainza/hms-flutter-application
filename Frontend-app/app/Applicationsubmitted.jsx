import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "../constants/colors";

export default function ApplicationSubmitted() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleContinueExploring = () => {
    // Navigate back to search page or main screen
    router.push("/Search");
  };

  const handleClose = () => {
    // Navigate back to previous screen or main screen
    router.push("/Search");
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Close Button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={handleClose}
        >
          <Ionicons name="close" size={24} color={Colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title}>Application Submitted!</Text>

        {/* Icon Placeholder */}
        <View style={styles.iconPlaceholder}>
          <Ionicons name="checkmark-circle-outline" size={80} color={Colors.textMuted} />
        </View>

        {/* Description Text */}
        <Text style={styles.description}>
          We've sent your application to the hostel Landlord. You'll be notified once your status is updated. Meanwhile, feel free to continue exploring other options.
        </Text>

        {/* Continue Button */}
        <TouchableOpacity 
          style={styles.continueButton}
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
    backgroundColor: Colors.background,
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
    color: Colors.textDark,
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
    color: Colors.textDark,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  continueButton: {
    backgroundColor: Colors.primary,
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
