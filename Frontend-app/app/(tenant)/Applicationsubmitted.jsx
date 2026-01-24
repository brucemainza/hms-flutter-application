/*
Overview:
- Tenant screen confirming application submission.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Displays success/next steps after submitting; routed via Expo Router.
*/

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import { createApplication } from "../../services/api";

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

      const response = await createApplication(payload);
      console.log("Application response:", response.status, response.data);
      setSuccess(true);
    } catch (err) {
      console.error("Application submission error:", err);
      console.error("Error status:", err.response?.status);
      console.error("Error data:", err.response?.data);
      
      let errorMessage = "Failed to submit application. Please try again.";
      
      // Handle specific error cases
      if (err.response?.status === 400) {
        const errorData = err.response?.data;
        if (errorData?.non_field_errors?.[0]) {
          const backendError = errorData.non_field_errors[0];
          // Make error message more user-friendly
          if (backendError.toLowerCase().includes("already applied")) {
            errorMessage = "You've already submitted an application for this hostel. Check your applications to see its status.";
          } else {
            errorMessage = backendError;
          }
        } else if (errorData?.detail) {
          errorMessage = errorData.detail;
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        }
      } else {
        errorMessage = err.response?.data?.detail || err.response?.data?.message || errorMessage;
      }
      
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueExploring = () => {
    // Navigate back to search page or main screen
    router.push("/Search");
  };

  const handleViewApplications = () => {
    // Navigate to applications screen
    router.push("/Applications");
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
            <View style={[styles.iconPlaceholder, { backgroundColor: error.toLowerCase().includes("already") ? "#f59e0b20" : "#ef444420" }]}>
              <Ionicons 
                name={error.toLowerCase().includes("already") ? "information-circle-outline" : "close-circle-outline"} 
                size={80} 
                color={error.toLowerCase().includes("already") ? "#f59e0b" : "#ef4444"} 
              />
            </View>

            <Text style={[styles.title, { color: colors.textDark }]}>
              {error.toLowerCase().includes("already") ? "Already Applied" : "Submission Failed"}
            </Text>
            
            <Text style={[styles.description, { color: colors.textMuted }]}>
              {error}
            </Text>

            <TouchableOpacity 
              style={[styles.continueButton, { backgroundColor: colors.primary }]}
              onPress={error.toLowerCase().includes("already") ? handleViewApplications : handleRetry}
            >
              <Text style={styles.continueButtonText}>
                {error.toLowerCase().includes("already") ? "View My Applications" : "Try Again"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.secondaryButton, { borderColor: colors.border }]}
              onPress={handleClose}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.textDark }]}>Go Back</Text>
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
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
  },
  closeButton: {
    padding: 8,
    marginLeft: 0,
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
    marginBottom: 12,
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
