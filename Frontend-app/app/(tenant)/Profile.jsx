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
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [emailUpdates, setEmailUpdates] = React.useState(true);
  const [smsAlerts, setSmsAlerts] = React.useState(false);

  // User data structure
  const mockTenant = {
    firstName: "Mambwe",
    lastName: "Chilebela",
    email: "mambwechilebela@gmail.com",
    phone: "+260 97 123 4567",
    university: "University of Zambia",
    initials: "MC",
    fullName: "Mambwe Chilebela",
  };

  const personalInfoItems = [
    {
      id: "name",
      title: "Full Name",
      value: mockTenant.fullName,
    },
    {
      id: "email",
      title: "Email Address",
      value: mockTenant.email,
    },
    {
      id: "phone",
      title: "Phone Number",
      value: mockTenant.phone,
    },
    {
      id: "university",
      title: "University",
      value: mockTenant.university,
    },
  ];

  const settingsItems = [
    {
      id: "notifications",
      title: "Push Notifications",
      subtitle: "Receive alerts for payments, maintenance, and events",
      type: "toggle",
      icon: "notifications-outline",
      value: notificationsEnabled,
      action: () => setNotificationsEnabled(!notificationsEnabled),
    },
    {
      id: "darkMode",
      title: "Dark Mode",
      subtitle: "Switch between light and dark themes",
      type: "toggle",
      icon: isDarkMode ? "moon-outline" : "sunny-outline",
      value: isDarkMode,
      action: toggleTheme,
    },
    {
      id: "language",
      title: "Language",
      subtitle: "English (US)",
      type: "chevron",
      icon: "language-outline",
      action: () => console.log("Change language"),
    },
    {
      id: "emailUpdates",
      title: "Email Updates",
      subtitle: "Receive marketing and service updates",
      type: "toggle",
      icon: "mail-outline",
      value: emailUpdates,
      action: () => setEmailUpdates(!emailUpdates),
    },
    {
      id: "smsAlerts",
      title: "SMS Alerts",
      subtitle: "Get critical alerts via SMS (fees may apply)",
      type: "toggle",
      icon: "phone-portrait-outline",
      value: smsAlerts,
      action: () => setSmsAlerts(!smsAlerts),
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
      id: "privacy",
      title: "Privacy & Security",
      icon: "shield-checkmark-outline",
      action: () => console.log("Privacy settings"),
    },
    {
      id: "terms",
      title: "Terms of Service",
      icon: "document-text-outline",
      action: () => console.log("Terms"),
    },
    {
      id: "about",
      title: "About HostelHub",
      icon: "information-circle-outline",
      action: () => console.log("About"),
    },
  ];

  // --- Render Helpers ---

  const renderPersonalInfoItem = (item) => (
    <View key={item.id} style={[styles.infoItem, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{item.title}</Text>
      <Text style={[styles.infoValue, { color: colors.textDark }]}>{item.value}</Text>
    </View>
  );

  const renderSettingsItem = (item) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.settingsItem, { backgroundColor: colors.card }]}
      onPress={() => {
        if (item.type !== "toggle") item.action();
      }}
      activeOpacity={item.type === "toggle" ? 1 : 0.7}
    >
      <View style={[styles.itemIconContainer, { backgroundColor: colors.primary + '15' }]}>
         <Ionicons name={item.icon} size={20} color={colors.primary} />
      </View>
      
      <View style={styles.settingsItemLeft}>
        <Text style={[styles.settingsTitle, { color: colors.textDark }]}>{item.title}</Text>
        <Text style={[styles.settingsSubtitle, { color: colors.textMuted }]} numberOfLines={1}>{item.subtitle}</Text>
      </View>
      
      <View style={styles.settingsItemRight}>
        {item.type === "toggle" ? (
          <Switch
            value={item.value}
            onValueChange={item.action}
            // Use dynamic colors for switch
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={isDarkMode ? colors.inputBackground : "#fff"}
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
      style={[styles.supportItem, { backgroundColor: colors.card }]}
      onPress={item.action}
      activeOpacity={0.7}
    >
      <View style={styles.supportItemLeft}>
        <View style={[styles.itemIconContainer, { backgroundColor: colors.inputBackground }]}>
          <Ionicons name={item.icon} size={20} color={colors.textDark} />
        </View>
        <Text style={[styles.supportText, { color: colors.textDark }]}>{item.title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    // Apply dynamic background color
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Profile</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={() => console.log("Open quick settings menu")}>
          <Ionicons name="cog-outline" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header Card */}
        <View style={[styles.profileHeaderCard, { backgroundColor: colors.card }]}>
          <View style={styles.profileHeaderContent}>
            <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
              {/* Use initials or icon */}
              <Text style={styles.avatarInitial}>{mockTenant.initials}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.textDark }]}>{mockTenant.fullName}</Text>
              <Text style={[styles.profileStatus, { color: colors.textMuted }]}>Verified Student at {mockTenant.university}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.editProfileButton, { backgroundColor: colors.inputBackground }]}
            onPress={() => console.log("Edit full profile")}
          >
            <Ionicons name="create-outline" size={16} color={colors.primary} />
            <Text style={[styles.editProfileButtonText, { color: colors.primary }]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Personal Information</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            {personalInfoItems.map(renderPersonalInfoItem)}
          </View>
        </View>

        {/* Settings/Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Preferences & App Settings</Text>
          <View style={styles.settingsList}>
            {settingsItems.map(renderSettingsItem)}
          </View>
        </View>

        {/* Support & Legal */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Support & Legal</Text>
          <View style={styles.supportList}>
            {supportItems.map(renderSupportItem)}
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Account Actions</Text>
          
          <TouchableOpacity
            style={[styles.accountButton, { backgroundColor: colors.card }]}
            onPress={() => console.log("Change password")}
            activeOpacity={0.7}
          >
            <Ionicons name="key-outline" size={20} color={colors.primary} />
            <Text style={[styles.accountButtonText, { color: colors.textDark }]}>Change Password</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.accountButton, { backgroundColor: colors.card }]}
            onPress={() => console.log("Delete account")}
            activeOpacity={0.7}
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
          activeOpacity={0.8}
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
    paddingHorizontal: 20, // Increased padding
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 26, // Larger title
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  settingsButton: {
    padding: 8,
    // Added modern button style
    width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center',
    // Using dynamic background color inline in component
  },
  scrollView: {
    flex: 1,
  },
  // Modern Profile Header Card
  profileHeaderCard: {
    marginBottom: 24,
    borderRadius: 20, // More rounded corners
    padding: 20,
    elevation: 3, // Add elevation for floating card effect
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    gap: 16,
  },
  profileHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    width: 70, // Slightly smaller avatar
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: "700",
    color: '#fff', // White text on primary background
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 2,
  },
  profileStatus: {
    fontSize: 13,
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginTop: 8,
    gap: 4,
  },
  editProfileButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  // Modernized Info Card
  infoCard: {
    borderRadius: 16, // Smoother corners
    paddingHorizontal: 20,
    paddingVertical: 8, // Adjust padding
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  infoItem: {
    paddingVertical: 12, // Reduced padding
    borderBottomWidth: 1,
    // borderBottomColor is handled inline
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  // Remove last border in list
  infoItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    // Add logic to hide last border (in component, not CSS)
  },
  
  // Settings and Support Lists (using gap for clean separation)
  settingsList: {
    gap: 10,
  },
  supportList: {
    gap: 10,
  },
  
  // Settings Item - Modern Look
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  itemIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  settingsItemLeft: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  settingsSubtitle: {
    fontSize: 12,
  },
  settingsItemRight: {
    marginLeft: 12,
  },

  // Support Item - Reuses settings item styles
  supportItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  supportItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  supportText: {
    fontSize: 16,
    fontWeight: "700",
  },
  
  // Account Buttons
  accountButton: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    gap: 12,
  },
  accountButtonText: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
  
  // Logout Button (more prominent)
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    gap: 8,
    elevation: 4,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
  versionContainer: {
    alignItems: "center",
    paddingBottom: 16,
  },
  versionText: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 11,
  },
});