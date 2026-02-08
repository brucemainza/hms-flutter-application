/*
Overview:
 FEATURE WILL BE IMPLEMENTED IN A LATER ITERATION OF THE SYSTEM..
- Tenant screen confirming group selection or formation.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Summarizes group details and next steps; routed via Expo Router.
*/

import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";

export default function GroupConfirmationPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [userConfirmed, setUserConfirmed] = useState(false);

  const groupMembers = [
    { 
      id: "1", 
      name: "You", 
      phone: "+260 955 876 543", 
      status: "confirm", // "confirm", "pending", "confirmed"
      isCurrentUser: true 
    },
    { 
      id: "2", 
      name: "Liseli Phiri", 
      phone: "+260 972 135 790", 
      status: "pending",
      isCurrentUser: false 
    },
    { 
      id: "3", 
      name: "Mutinta Banda", 
      phone: "+260 977 654 321", 
      status: "confirmed",
      isCurrentUser: false 
    },
    { 
      id: "4", 
      name: "Luyando Mulenga", 
      phone: "+260 965 432 198", 
      status: "confirmed",
      isCurrentUser: false 
    },
  ];

  const handleConfirmUser = () => {
    setUserConfirmed(true);
  };

  const handleSubmitApplication = () => {
    // Check if all members are confirmed
    const allConfirmed = groupMembers.every(member => 
      member.isCurrentUser ? userConfirmed : member.status === "confirmed"
    );
    
    if (allConfirmed) {
      router.push("/application-success");
    } else {
      // Show alert or handle incomplete confirmation
      alert("Please wait for all members to confirm their details.");
    }
  };

  const renderStatusIndicator = (member) => {
    if (member.isCurrentUser) {
      if (userConfirmed) {
        return (
          <View style={[styles.statusPill, { backgroundColor: colors.primary }]}>
            <Text style={styles.confirmedText}>Confirmed</Text>
          </View>
        );
      } else {
        return (
          <TouchableOpacity onPress={handleConfirmUser}>
            <Text style={[styles.confirmLink, { color: colors.primary }]}>Confirm</Text>
          </TouchableOpacity>
        );
      }
    }

    switch (member.status) {
      case "pending":
        return (
          <View style={[styles.statusPill, { backgroundColor: colors.border }]}>
            <Text style={[styles.pendingText, { color: colors.textMuted }]}>Pending</Text>
          </View>
        );
      case "confirmed":
        return (
          <View style={[styles.statusPill, { backgroundColor: colors.primary }]}>
            <Text style={styles.confirmedText}>Confirmed</Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="menu" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={[styles.title, { color: colors.textDark }]}>Confirm Group Details</Text>
          <Text style={[styles.instructions, { color: colors.textMuted }]}>
            We've notified your group to confirm their details so that once they do, you can submit on everyone's behalf. Remind them to check their notifications.
          </Text>
        </View>

        {/* Group Members List */}
        <View style={styles.membersContainer}>
          {groupMembers.map((member) => (
            <View key={member.id} style={[styles.memberItem, { borderBottomColor: colors.border }]}>
              <View style={[styles.profilePicture, { backgroundColor: colors.inputBackground }]}>
                <Ionicons name="images-outline" size={24} color={colors.textMuted} />
              </View>
              <View style={styles.memberInfo}>
                <Text style={[styles.memberName, { color: colors.textDark }]}>{member.name}</Text>
                <Text style={[styles.memberPhone, { color: colors.textMuted }]}>{member.phone}</Text>
              </View>
              <View style={styles.statusContainer}>
                {renderStatusIndicator(member)}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.submitButtonContainer, { paddingBottom: insets.bottom + 12, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={[styles.submitButton, { backgroundColor: colors.primary }]}
          onPress={handleSubmitApplication}
        >
          <Text style={styles.submitButtonText}>Submit Application</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  titleSection: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  instructions: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  membersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Space for submit button
  },
  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  profilePicture: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  memberPhone: {
    fontSize: 14,
  },
  statusContainer: {
    alignItems: "flex-end",
  },
  confirmLink: {
    fontSize: 14,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  pendingText: {
    fontSize: 12,
    fontWeight: "500",
  },
  confirmedText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  submitButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
