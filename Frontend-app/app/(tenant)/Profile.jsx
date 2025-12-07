// app/Profile.jsx
import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode, toggleDarkMode } = useTheme();

  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [emailUpdates, setEmailUpdates] = React.useState(true);
  const [smsAlerts, setSmsAlerts] = React.useState(false);

  const personalInfoItems = [
    {
      id: "name",
      title: "Full Name",
      value: "Mambwe Chilebela",
      editable: true,
      action: () => console.log("Edit name"),
    },
    {
      id: "email",
      title: "Email Address",
      value: "mambwechilebela@gmail.com",
      editable: true,
      action: () => console.log("Edit email"),
    },
    {
      id: "phone",
      title: "Phone Number",
      value: "+260 97 123 4567",
      editable: true,
      action: () => console.log("Edit phone"),
    },
    {
      id: "university",
      title: "University",
      value: "University of Zambia",
      editable: true,
      action: () => console.log("Edit university"),
    },
    {
      id: "studentId",
      title: "Student ID",
      value: "2023-12345",
      editable: false,
    },
  ];

  const settingsItems = [
    {
      id: "notifications",
      title: "Push Notifications",
      subtitle: "Receive app notifications",
      type: "toggle",
      value: notificationsEnabled,
      action: () => setNotificationsEnabled(!notificationsEnabled),
    },
    {
      id: "darkMode",
      title: "Dark Mode",
      subtitle: "Switch between themes",
      type: "toggle",
      value: isDarkMode,
      action: toggleDarkMode,
    },
    {
      id: "emailUpdates",
      title: "Email Updates",
      subtitle: "Receive email notifications",
      type: "toggle",
      value: emailUpdates,
      action: () => setEmailUpdates(!emailUpdates),
    },
    {
      id: "smsAlerts",
      title: "SMS Alerts",
      subtitle: "Receive SMS notifications",
      type: "toggle",
      value: smsAlerts,
      action: () => setSmsAlerts(!smsAlerts),
    },
    {
      id: "language",
      title: "Language",
      subtitle: "English",
      type: "chevron",
      action: () => console.log("Change language"),
    },
    {
      id: "privacy",
      title: "Privacy & Security",
      subtitle: "Manage your data",
      type: "chevron",
      action: () => console.log("Privacy settings"),
    },
  ];

  const supportItems = [
    {
      id: "help",
      title: "Help Center",
      icon: "help-circle-outline",
      action: () => console.log("Help Center"),
    },
    {
      id: "contact",
      title: "Contact Support",
      icon: "chatbubble-outline",
      action: () => console.log("Contact Support"),
    },
    {
      id: "faq",
      title: "FAQs",
      icon: "document-text-outline",
      action: () => console.log("FAQs"),
    },
    {
      id: "terms",
      title: "Terms of Service",
      icon: "shield-checkmark-outline",
      action: () => console.log("Terms"),
    },
    {
      id: "privacyPolicy",
      title: "Privacy Policy",
      icon: "lock-closed-outline",
      action: () => console.log("Privacy Policy"),
    },
    {
      id: "about",
      title: "About HostelHub",
      icon: "information-circle-outline",
      action: () => console.log("About"),
    },
  ];

  const renderPersonalInfoItem = (item) => (
    <View key={item.id} style={[styles.infoItem, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{item.title}</Text>
      <View style={styles.infoValueRow}>
        <Text style={[styles.infoValue, { color: colors.textDark }]}>{item.value}</Text>
        {item.editable && (
          <TouchableOpacity onPress={item.action}>
            <Ionicons name="pencil" size={18} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderSettingsItem = (item) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.settingsItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={item.type === "toggle" ? undefined : item.action}
      activeOpacity={item.type === "toggle" ? 1 : 0.7}
    >
      <View style={styles.settingsItemLeft}>
        <Text style={[styles.settingsTitle, { color: colors.textDark }]}>{item.title}</Text>
        <Text style={[styles.settingsSubtitle, { color: colors.textMuted }]}>{item.subtitle}</Text>
      </View>
      <View style={styles.settingsItemRight}>
        {item.type === "toggle" ? (
          <Switch
            value={item.value}
            onValueChange={item.action}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        ) : (
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderSupportItem = (item) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.supportItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={item.action}
    >
      <View style={styles.supportItemLeft}>
        <View style={[styles.supportIcon, { backgroundColor: colors.inputBackground }]}>
          <Ionicons name={item.icon} size={20} color={colors.textDark} />
        </View>
        <Text style={[styles.supportText, { color: colors.textDark }]}>{item.title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Profile & Settings</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={() => console.log("Quick settings")}>
          <Ionicons name="ellipsis-horizontal" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={[styles.profileHeader, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.profileHeaderContent}>
            <View style={[styles.avatarContainer, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="person" size={48} color={colors.textMuted} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.textDark }]}>Mambwe Chilebela</Text>
              <Text style={[styles.profileStatus, { color: colors.textMuted }]}>Verified Student</Text>
              <TouchableOpacity
                style={[styles.editProfileButton, { backgroundColor: colors.inputBackground }]}
                onPress={() => console.log("Edit full profile")}
              >
                <Text style={[styles.editProfileButtonText, { color: colors.primary }]}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.editAvatarButton, { backgroundColor: colors.primary }]}
            onPress={() => console.log("Edit photo")}
          >
            <Ionicons name="camera" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Personal Information */}
        <View style={[styles.section, { marginHorizontal: 16, marginBottom: 24 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textDark, marginBottom: 12 }]}>Personal Information</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {personalInfoItems.map(renderPersonalInfoItem)}
          </View>
        </View>

        {/* Settings */}
        <View style={[styles.section, { marginHorizontal: 16, marginBottom: 24 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textDark, marginBottom: 12 }]}>Preferences</Text>
          <View style={styles.settingsList}>
            {settingsItems.map(renderSettingsItem)}
          </View>
        </View>

        {/* Support & Legal */}
        <View style={[styles.section, { marginHorizontal: 16, marginBottom: 24 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textDark, marginBottom: 12 }]}>Support & Legal</Text>
          <View style={styles.supportList}>
            {supportItems.map(renderSupportItem)}
          </View>
        </View>

        {/* Account Actions */}
        <View style={[styles.section, { marginHorizontal: 16, marginBottom: 24 }]}>
          <Text style={[styles.sectionTitle, { color: colors.textDark, marginBottom: 12 }]}>Account</Text>
          <TouchableOpacity
            style={[styles.accountButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => console.log("Change password")}
          >
            <Ionicons name="key-outline" size={20} color={colors.textDark} />
            <Text style={[styles.accountButtonText, { color: colors.textDark }]}>Change Password</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.accountButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => console.log("Delete account")}
          >
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
            <Text style={[styles.accountButtonText, { color: "#ef4444" }]}>Delete Account</Text>
            <Ionicons name="chevron-forward" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: "#ef4444" }]}
          onPress={() => {
            // Handle logout
            router.replace("/Login");
          }}
        >
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={[styles.versionText, { color: colors.textMuted }]}>Hostel Management System v1.0.0</Text>
          <Text style={[styles.copyrightText, { color: colors.textMuted }]}>© 2025 GladTidings Software Ltd. All rights reserved.</Text>
        </View>
      </ScrollView>

      <BottomNav />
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
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "500",
  },
  settingsButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    position: "relative",
  },
  profileHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  editAvatarButton: {
    position: "absolute",
    top: 60,
    left: 60,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  profileStatus: {
    fontSize: 14,
    marginBottom: 12,
  },
  editProfileButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  editProfileButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  infoCard: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  infoItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoValueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  settingsList: {
    gap: 8,
  },
  settingsItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  settingsItemLeft: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  settingsSubtitle: {
    fontSize: 12,
  },
  settingsItemRight: {
    marginLeft: 12,
  },
  supportList: {
    gap: 8,
  },
  supportItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  supportItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  supportIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  supportText: {
    fontSize: 16,
    fontWeight: "500",
  },
  accountButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  accountButtonText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 12,
    flex: 1,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 24,
    gap: 8,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  versionContainer: {
    alignItems: "center",
    paddingBottom: 16,
  },
  versionText: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 12,
  },
});