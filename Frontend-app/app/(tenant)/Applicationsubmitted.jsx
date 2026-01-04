import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import { createApplication } from "../lib/api";

export default function ApplicationSubmitted() {
  const router = useRouter();
  const { hostelId } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [submitting, setSubmitting] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    submitApplication();
  }, []);

  const submitApplication = async () => {
    if (!hostelId) {
      setError("No hostel selected. Please try again.");
      setSubmitting(false);
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        block: parseInt(hostelId, 10),
        application_type: "individual",
      };

      await createApplication(payload);
      setSuccess(true);
    } catch (err) {
      console.error("Application submission error:", err);
      const errorMessage = err.response?.data?.detail || err.response?.data?.message || "Failed to submit application. Please try again.";
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueExploring = () => {
    // Navigate back to search page or main screen
    router.push("/Search");
  };

  const handleClose = () => {
    // Navigate back to previous screen or main screen
    router.push("/Search");
  };

  const handleRetry = () => {
    submitApplication();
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
        {submitting ? (
          <>
            <ActivityIndicator size="large" color={colors.primary} style={{ marginBottom: 20 }} />
            <Text style={[styles.title, { color: colors.textDark }]}>Submitting Application...</Text>
            <Text style={[styles.description, { color: colors.textMuted }]}>
              Please wait while we send your application to the landlord.
            </Text>
          </>
        ) : error ? (
          <>
            <Text style={[styles.title, { color: colors.textDark }]}>Submission Failed</Text>
            
            <View style={[styles.iconPlaceholder, { backgroundColor: "#ef444420" }]}>
              <Ionicons name="close-circle-outline" size={80} color="#ef4444" />
            </View>

            <Text style={[styles.description, { color: colors.textMuted }]}>
              {error}
            </Text>

            <TouchableOpacity 
              style={[styles.continueButton, { backgroundColor: colors.primary, marginBottom: 12 }]}
              onPress={handleRetry}
            >
              <Text style={styles.continueButtonText}>Retry</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.continueButton, { backgroundColor: colors.inputBackground }]}
              onPress={handleClose}
            >
              <Text style={[styles.continueButtonText, { color: colors.textDark }]}>Go Back</Text>
            </TouchableOpacity>
          </>
        ) : success ? (
          <>
            <Text style={[styles.title, { color: colors.textDark }]}>Application Submitted!</Text>

            <View style={[styles.iconPlaceholder, { backgroundColor: "#10b98120" }]}>
              <Ionicons name="checkmark-circle-outline" size={80} color="#10b981" />
            </View>

            <Text style={[styles.description, { color: colors.textMuted }]}>
              We've sent your application to the hostel landlord. You'll be notified once your status is updated. Meanwhile, feel free to continue exploring other options.
            </Text>

            <TouchableOpacity 
              style={[styles.continueButton, { backgroundColor: colors.primary }]}
              onPress={handleContinueExploring}
            >
              <Text style={styles.continueButtonText}>Continue Exploring</Text>
            </TouchableOpacity>
          </>
        ) : null}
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
