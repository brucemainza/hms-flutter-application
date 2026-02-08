/*
Overview:
- Super admin screen for inspecting a single application’s details.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Displays applicant information and actions; routed via Expo Router.
*/

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  TextInput,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import { getLandlordApplications, reviewApplication } from "../../services/api";

export default function ApplicationDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const formatDateShort = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "N/A";
    const dd = String(date.getDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mmm = months[date.getMonth()];
    const yyyy = date.getFullYear();
    return `${dd}-${mmm}-${yyyy}`;
  };

  const resolveGender = (app) => {
    const candidates = [
      app.applicant?.gender,
      app.applicant?.gender_display,
      app.applicant?.sex,
      app.applicant?.profile?.gender,
      app.applicant?.profile?.sex,
      app.applicant_gender,
      app.gender_display,
      app.gender,
    ].filter(Boolean);

    const value = candidates.find((v) => typeof v === "string" && v.trim().length > 0);
    if (!value) return "N/A";

    const lower = value.toLowerCase();
    if (lower.startsWith("m")) return "Male";
    if (lower.startsWith("f")) return "Female";
    return value;
  };

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showDeadlineModal, setShowDeadlineModal] = useState(false);
  const [deadlineDate, setDeadlineDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );

  useEffect(() => {
    loadApplicationDetails();
  }, [id]);

  const loadApplicationDetails = async () => {
    try {
      setLoading(true);
      const res = await getLandlordApplications();
      const app = res.data.find((a) => a.id.toString() === id.toString());
      
      if (app) {
        setApplication({
          ...app,
          tenant_name: app.applicant?.name || app.applicant?.email || 'Unknown Tenant',
          tenant_email: app.applicant?.email || 'N/A',
          tenant_phone: app.applicant?.phone || 'N/A',
          tenant_gender: resolveGender(app),
          tenant_dob: app.applicant?.date_of_birth || app.applicant?.dob || 'N/A',
          tenant_university: app.applicant?.university || 'N/A',
          tenant_program: app.applicant?.study_program || app.applicant?.program || 'N/A',
          hostel_name: app.block?.name || app.block || 'Unknown Hostel',
          applied_date: formatDateShort(app.created_at),
          app_type: app.application_type || 'individual',
        });
      } else {
        Alert.alert("Error", "Application not found");
        router.back();
      }
    } catch (err) {
      console.error("Failed to load application:", err);
      Alert.alert("Error", "Failed to load application details");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (action) => {
    if (action === "offer") {
      setShowDeadlineModal(true);
    } else {
      Alert.alert(
        "Reject Application",
        "Are you sure you want to reject this application?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Reject",
            style: "destructive",
            onPress: async () => {
              await submitReview(action);
            },
          },
        ]
      );
    }
  };

  const handleApproveWithDeadline = async () => {
    if (!deadlineDate) {
      Alert.alert("Error", "Please enter a deadline date in YYYY-MM-DD format");
      return;
    }

    // Validate the deadline date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const selectedDate = new Date(deadlineDate);
    selectedDate.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 7);

    if (selectedDate < tomorrow) {
      Alert.alert(
        "Invalid Date",
        "The deadline must be at least tomorrow. You cannot select today or previous dates."
      );
      return;
    }

    if (selectedDate > maxDate) {
      Alert.alert(
        "Invalid Date",
        "The deadline cannot be more than 7 days from today."
      );
      return;
    }

    setShowDeadlineModal(false);
    await submitReview("offer", deadlineDate);
  };

  const submitReview = async (action, deadline = null) => {
    try {
      setSubmitting(true);
      const payload = {
        action: action,
      };

      if (action === "offer" && deadline) {
        payload.accept_deadline = deadline;
      }

      await reviewApplication(application.id, payload);

      Alert.alert(
        "Success",
        `Application has been ${action === "offer" ? "approved" : "rejected"} successfully`,
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err) {
      console.error(`Failed to ${action === "offer" ? "approve" : "reject"} application:`, err);
      Alert.alert(
        "Error",
        err.response?.data?.detail || `Failed to ${action === "offer" ? "approve" : "reject"} application. Please try again.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "#10b981";
      case "rejected":
        return "#ef4444";
      case "pending":
        return "#f59e0b";
      default:
        return colors.textMuted;
    }
  };

  const getStatusBg = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "#10b98115";
      case "rejected":
        return "#ef444415";
      case "pending":
        return "#f59e0b15";
      default:
        return colors.inputBackground;
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={28} color={colors.textDark} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>
            Application Details
          </Text>
          <View style={{ width: 28 }} />
        </View>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
        <LandlordBottomNav />
      </View>
    );
  }

  if (!application) {
    return null;
  }

  const isPending = application.status?.toLowerCase() === "pending";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>
          Application Details
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Badge */}
        <View style={styles.section}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusBg(application.status) },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(application.status) },
              ]}
            >
              {application.status?.toUpperCase() || "PENDING"}
            </Text>
          </View>
        </View>

        {/* Applicant Info Card */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>
            Applicant Information
          </Text>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={styles.infoRow}>
              <Ionicons name="person" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Full Name
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.tenant_name}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="mail" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Email Address
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.tenant_email}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="call" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Phone Number
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.tenant_phone}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="male-female" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Gender
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.tenant_gender === 'M' ? 'Male' : application.tenant_gender === 'F' ? 'Female' : application.tenant_gender}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Date of Birth
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.tenant_dob !== 'N/A' 
                    ? formatDateShort(application.tenant_dob)
                    : 'N/A'}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="school" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  University
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.tenant_university}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="book" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Study Program
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.tenant_program}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Application Info Card */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>
            Application Details
          </Text>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <View style={styles.infoRow}>
              <Ionicons name="business" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Hostel/Block
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.hostel_name}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="calendar" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Application Date
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.applied_date}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="people" size={20} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
                  Application Type
                </Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {application.app_type === "individual" 
                    ? "Individual Application" 
                    : application.app_type === "group"
                    ? "Group Application"
                    : "Not Specified"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons - Only show if pending */}
        {isPending && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.approveButton, { backgroundColor: colors.primary }]}
              onPress={() => handleReview("offer")}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={24} color="#fff" />
                  <Text style={styles.buttonText}>Approve Application</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.rejectButton,
                { backgroundColor: colors.card, borderColor: "#ef4444" },
              ]}
              onPress={() => handleReview("reject")}
              disabled={submitting}
            >
              <Ionicons name="close-circle" size={24} color="#ef4444" />
              <Text style={[styles.rejectButtonText, { color: "#ef4444" }]}>
                Reject Application
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Deadline Modal */}
      <Modal
        visible={showDeadlineModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeadlineModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.textDark }]}>
              Set Acceptance Deadline
            </Text>
            <Text style={[styles.modalSubtitle, { color: colors.textMuted }]}>
              When should the applicant respond by?
            </Text>

            <TextInput
              style={[
                styles.dateInput,
                {
                  borderColor: colors.border,
                  color: colors.textDark,
                  backgroundColor: colors.inputBackground,
                },
              ]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
              value={deadlineDate}
              onChangeText={setDeadlineDate}
            />

            <Text style={[styles.dateHint, { color: colors.textMuted }]}>
              Format: YYYY-MM-DD (e.g., 2026-01-18){"\n"}
              Deadline must be between tomorrow and 7 days from today
            </Text>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.inputBackground }]}
                onPress={() => setShowDeadlineModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: colors.textDark }]}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={handleApproveWithDeadline}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: "#fff", fontWeight: "800" }]}>
                    Approve
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <LandlordBottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 140,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 16,
  },
  approveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  rejectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  rejectButtonText: {
    fontSize: 16,
    fontWeight: "800",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  dateInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 8,
    fontWeight: "600",
  },
  dateHint: {
    fontSize: 12,
    marginBottom: 20,
  },
  modalButtonContainer: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
