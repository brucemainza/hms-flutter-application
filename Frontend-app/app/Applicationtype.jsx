import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../constants/colors";

export default function ApplicationType() {
  const router = useRouter();

  const handleApplyAlone = () => {
    // Navigate to individual application flow
    router.push("/Applicationsubmitted");
  };

  const handleApplyGroup = () => {
    // Navigate to group application flow
    router.push("/Groupsearch");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={24} color={Colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Title Section */}
      <View style={styles.titleSection}>
        <Text style={styles.title}>Application Type</Text>
        <Text style={styles.subtitle}>How would you like to apply?</Text>
      </View>

      {/* Application Options */}
      <View style={styles.optionsContainer}>
        {/* Apply Alone Card */}
        <View style={styles.optionCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="person-outline" size={48} color={Colors.textMuted} />
          </View>
          <Text style={styles.description}>
            Just for you. submit your personal application.
          </Text>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleApplyAlone}
          >
            <Text style={styles.buttonText}>Apply Alone</Text>
          </TouchableOpacity>
        </View>

        {/* Apply as a Group Card */}
        <View style={styles.optionCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="people-outline" size={48} color={Colors.textMuted} />
          </View>
          <Text style={styles.description}>
            Apply together with friends and secure rooms as a group.
          </Text>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleApplyGroup}
          >
            <Text style={styles.buttonText}>Apply as a Group</Text>
          </TouchableOpacity>
        </View>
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
  titleSection: {
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 5,
    marginTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.textDark,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textDark,
    textAlign: "center",
  },
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  optionCard: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  actionButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
