import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "../constants/colors";

export default function GroupConfirmationPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
          <View style={[styles.statusPill, styles.confirmedPill]}>
            <Text style={styles.confirmedText}>Confirmed</Text>
          </View>
        );
      } else {
        return (
          <TouchableOpacity onPress={handleConfirmUser}>
            <Text style={styles.confirmLink}>Confirm</Text>
          </TouchableOpacity>
        );
      }
    }

    switch (member.status) {
      case "pending":
        return (
          <View style={[styles.statusPill, styles.pendingPill]}>
            <Text style={styles.pendingText}>Pending</Text>
          </View>
        );
      case "confirmed":
        return (
          <View style={[styles.statusPill, styles.confirmedPill]}>
            <Text style={styles.confirmedText}>Confirmed</Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="menu" size={24} color={Colors.textDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={24} color={Colors.textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Confirm Group Details</Text>
          <Text style={styles.instructions}>
            We've notified your group to confirm their details so that once they do, you can submit on everyone's behalf. Remind them to check their notifications.
          </Text>
        </View>

        {/* Group Members List */}
        <View style={styles.membersContainer}>
          {groupMembers.map((member) => (
            <View key={member.id} style={styles.memberItem}>
              <View style={styles.profilePicture}>
                <Ionicons name="images-outline" size={24} color={Colors.textMuted} />
              </View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.memberPhone}>{member.phone}</Text>
              </View>
              <View style={styles.statusContainer}>
                {renderStatusIndicator(member)}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.submitButtonContainer, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity 
          style={styles.submitButton}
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
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.background,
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
    color: Colors.textDark,
    marginBottom: 12,
    textAlign: "center",
  },
  instructions: {
    fontSize: 14,
    color: Colors.textMuted,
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
    borderBottomColor: Colors.border,
  },
  profilePicture: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F3F4F6",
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
    color: Colors.textDark,
    marginBottom: 4,
  },
  memberPhone: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  statusContainer: {
    alignItems: "flex-end",
  },
  confirmLink: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  pendingPill: {
    backgroundColor: "#FEF3C7", // Light yellow
  },
  confirmedPill: {
    backgroundColor: "#D1FAE5", // Light green
  },
  pendingText: {
    color: "#D97706", // Darker yellow/orange
    fontSize: 12,
    fontWeight: "500",
  },
  confirmedText: {
    color: "#059669", // Darker green
    fontSize: 12,
    fontWeight: "500",
  },
  submitButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  submitButton: {
    backgroundColor: Colors.primary,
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
