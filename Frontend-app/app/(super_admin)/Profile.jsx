/*
Overview:
- Super admin profile/settings screen.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Mirrors tenant profile layout with admin-specific navigation.
- Routed via Expo Router; this file maps to the `(super_admin)` route segment.
*/

// app/(super_admin)/Profile.jsx
import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, ActivityIndicator, Alert, Image, Modal, RefreshControl } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import QuickSettingsModal from "../../components/QuickSettingsModal";
import { getProfile, logoutRequest } from "../../services/api";

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [quickSettingsVisible, setQuickSettingsVisible] = useState(false);
  const [fullScreenImageVisible, setFullScreenImageVisible] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      fetchProfileData();
    }, [])
  );

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getProfile();
      setProfileData(res.data);
    } catch (err) {
      setError(err.message || "Failed to load profile");
      Alert.alert("Error", "Failed to load profile data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfileData().finally(() => setRefreshing(false));
  };

  const handleLogout = async () => {
    Alert.alert(
      "Confirm Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", onPress: () => {} },
        {
          text: "Logout",
          onPress: async () => {
            try {
              await logoutRequest();
            } catch (err) {
              console.error("Logout error:", err);
            }
            router.replace("/Login");
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleQuickSettingChange = (settingId, value) => {
    switch (settingId) {
      case "notifications":
        setNotificationsEnabled(value);
        break;
      case "emailUpdates":
        setEmailUpdates(value);
        break;
      case "isDarkMode":
        toggleTheme();
        break;
      default:
        break;
    }
  };

  const personalInfoItems = [
    {
      id: "name",
      title: "Full Name",
      value: profileData?.name || profileData?.first_name || "N/A",
    },
    {
      id: "email",
      title: "Email Address",
      value: profileData?.email || "N/A",
    },
    {
      id: "phone",
      title: "Phone Number",
      value: profileData?.phone || "N/A",
    },
    {
      id: "role",
      title: "Role",
      value: profileData?.role || "Landlord",
    },
  ];

  const settingsItems = [
    {
      id: "notifications",
      title: "Push Notifications",
      subtitle: "Receive alerts for payments and bookings",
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
      id: "emailUpdates",
      title: "Email Updates",
      subtitle: "Receive service updates (Coming soon)",
      type: "toggle",
      icon: "mail-outline",
      value: emailUpdates,
      disabled: true,
      action: () => setEmailUpdates(!emailUpdates),
    },
  ];

  const supportItems = [
    {
      id: "contact",
      title: "Contact Support",
      icon: "chatbubble-outline",
      action: () => console.log("Contact Support"),
    },
    {
      id: "about",
      title: "About HMS",
      icon: "information-circle-outline",
      action: () => console.log("About"),
    },
  ];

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
        <Text
          style={[
            styles.settingsTitle,
            { color: item.disabled ? colors.textMuted : colors.textDark },
          ]}
        >
          {item.title}
        </Text>
        <Text
          style={[
            styles.settingsSubtitle,
            { color: colors.textMuted },
          ]}
          numberOfLines={2}
        >
          {item.subtitle}
        </Text>
      </View>
      
      <View style={styles.settingsItemRight}>
        {item.type === "toggle" ? (
          <Switch
            value={item.value}
            onValueChange={item.action}
            trackColor={{
              false: colors.border,
              true: item.disabled ? colors.border : colors.primary,
            }}
            thumbColor={
              item.disabled
                ? colors.textMuted
                : isDarkMode
                ? colors.inputBackground
                : "#fff"
            }
            disabled={item.disabled}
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
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {loading && (
        <View style={[styles.loadingOverlay, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading profile...</Text>
        </View>
      )}

      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Profile</Text>
        <TouchableOpacity 
          style={styles.settingsButton} 
          onPress={() => setQuickSettingsVisible(true)}
        >
          <Ionicons name="cog-outline" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {!loading && profileData && (
          <View style={[styles.profileHeaderCard, { backgroundColor: colors.card }]}>
            <View style={styles.profileHeaderContent}>
              <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
                {profileData?.profile_picture ? (
                  <TouchableOpacity onPress={() => setFullScreenImageVisible(true)}>
                    <Image
                      source={{ uri: profileData.profile_picture }}
                      style={styles.profileImage}
                    />
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.avatarInitial}>
                    {(profileData?.name || "U").charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: colors.textDark }]}>
                  {profileData?.name || "User"}
                </Text>
                <Text style={[styles.profileStatus, { color: colors.textMuted }]}>
                  {profileData?.role || "Landlord"}
                </Text>
                <Text style={[styles.profileStatus, { color: colors.textMuted, marginTop: 4 }]}>
                  {profileData?.email || ""}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.editProfileButton, { backgroundColor: colors.inputBackground }]}
              onPress={() => router.push("/(super_admin)/EditProfile")}
            >
              <Ionicons name="create-outline" size={16} color={colors.primary} />
              <Text style={[styles.editProfileButtonText, { color: colors.primary }]}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && profileData && (
          <>
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Personal Information</Text>
              <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                {personalInfoItems.map(renderPersonalInfoItem)}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Preferences & App Settings</Text>
              <View style={styles.settingsList}>
                {settingsItems.map(renderSettingsItem)}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Support & Legal</Text>
              <View style={styles.supportList}>
                {supportItems.map(renderSupportItem)}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Account Actions</Text>
              
              <TouchableOpacity
                style={[styles.accountButton, { backgroundColor: colors.card }]}
                onPress={() => router.push("/(super_admin)/ChangePassword")}
                activeOpacity={0.7}
              >
                <Ionicons name="key-outline" size={20} color={colors.primary} />
                <Text style={[styles.accountButtonText, { color: colors.textDark }]}>Change Password</Text>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.accountButton, { backgroundColor: colors.card }]}
                onPress={() => router.push("/(super_admin)/DeleteAccount")}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
                <Text style={[styles.accountButtonText, { color: "#ef4444" }]}>Delete Account</Text>
                <Ionicons name="chevron-forward" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.logoutButton, { backgroundColor: "#ef4444" }]}
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <Ionicons name="log-out-outline" size={20} color="#fff" />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>

            <View style={styles.versionContainer}>
              <Text style={[styles.versionText, { color: colors.textMuted }]}>Hostel Management System v1.0.0</Text>
              <Text style={[styles.copyrightText, { color: colors.textMuted }]}>© 2026 GladTidings Software Ltd. All rights reserved.</Text>
            </View>
          </>
        )}
      </ScrollView>

      <LandlordBottomNav />
      
      <QuickSettingsModal
        visible={quickSettingsVisible}
        onClose={() => setQuickSettingsVisible(false)}
        settings={{
          notificationsEnabled,
          emailUpdates,
          isDarkMode,
        }}
        onSettingChange={handleQuickSettingChange}
      />

      <Modal
        visible={fullScreenImageVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFullScreenImageVisible(false)}
      >
        <View style={styles.fullScreenImageContainer}>
          <TouchableOpacity
            style={styles.fullScreenCloseButton}
            onPress={() => setFullScreenImageVisible(false)}
          >
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {profileData?.profile_picture && (
            <Image
              source={{ uri: profileData.profile_picture }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "500",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  settingsButton: {
    padding: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  profileHeaderCard: {
    marginBottom: 24,
    borderRadius: 20,
    padding: 20,
    elevation: 3,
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
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarInitial: {
    fontSize: 24,
    fontWeight: "700",
    color: '#fff',
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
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
  infoCard: {
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  infoItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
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
  settingsList: {
    gap: 10,
  },
  supportList: {
    gap: 10,
  },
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
  fullScreenImageContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenImage: {
    width: "100%",
    height: "100%",
  },
  fullScreenCloseButton: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
});