// app/Profile.jsx
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, ActivityIndicator, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { getProfile, updateProfile, changePassword } from "../../app/lib/api";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";

const rentSummary = {
  currentMonth: "October 2024",
  amountDue: "K 1,200",
  dueDate: "2024-10-31",
  status: "pending", // paid, pending, overdue
  lastPayment: "K 1,200",
  lastPaymentDate: "2024-09-28",
  totalPaid: "K 3,600",
  paymentHistory: [
    { month: "September 2024", amount: "K 1,200", status: "paid", date: "2024-09-28" },
    { month: "August 2024", amount: "K 1,200", status: "paid", date: "2024-08-30" },
    { month: "July 2024", amount: "K 1,200", status: "paid", date: "2024-07-29" },
  ],
};

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [imageUri, setImageUri] = useState(user?.profile_image || null);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await getProfile();
        const u = res.data;
        setName(u.name || "");
        setEmail(u.email || "");
        setImageUri(u.profile_image || null);
      } catch (e) {
        console.warn("Profile fetch failed", e);
      }
    })();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (!result.cancelled) setImageUri(result.uri);
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      if (imageUri && !imageUri.startsWith("http")) {
        fd.append("profile_image", { uri: imageUri, name: "profile.jpg", type: "image/jpeg" });
      }
      await updateProfile(fd);
      await refreshProfile();
      Alert.alert("Success", "Profile updated");
    } catch (err) {
      console.error(err);
      Alert.alert("Update failed", "Check network/backend");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      setLoading(true);
      await changePassword(oldPassword, newPassword);
      Alert.alert("Success", "Password changed");
      setShowPasswordChange(false);
      setOldPassword("");
      setNewPassword("");
    } catch (e) {
      Alert.alert("Failed", "Check current password");
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    {
      id: "applications",
      title: "My Applications",
      icon: "document-text-outline",
      action: () => console.log("Applications"),
      badge: 3,
    },
    {
      id: "saved",
      title: "Saved Hostels",
      icon: "bookmark-outline",
      action: () => router.push("/saved"),
    },
    {
      id: "notifications",
      title: "Notifications",
      icon: "notifications-outline",
      action: () => console.log("Notifications"),
      badge: 2,
    },
    {
      id: "settings",
      title: "Settings",
      icon: "settings-outline",
      action: () => console.log("Settings"),
    },
    {
      id: "help",
      title: "Help & Support",
      icon: "help-circle-outline",
      action: () => console.log("Help"),
    },
    {
      id: "about",
      title: "About",
      icon: "information-circle-outline",
      action: () => console.log("About"),
    },
  ];

  const renderMenuItem = (item) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={item.action}
    >
      <View style={styles.menuItemLeft}>
        <View style={[styles.menuIcon, { backgroundColor: colors.inputBackground }]}>
          <Ionicons name={item.icon} size={20} color={colors.textDark} />
        </View>
        <Text style={[styles.menuText, { color: colors.textDark }]}>{item.title}</Text>
      </View>
      <View style={styles.menuItemRight}>
        {item.badge && (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Profile</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section */}
        <View style={[styles.profileSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.profileHeader}>
            <View style={[styles.avatarContainer, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="person" size={48} color={colors.textMuted} />
            </View>
            <TouchableOpacity
              style={[styles.editAvatarButton, { backgroundColor: colors.primary }]}
              onPress={() => console.log("Edit photo")}
            >
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.textDark }]}>Mambwe Chilebela</Text>
            <Text style={[styles.profileEmail, { color: colors.textMuted }]}>mambwechilebela@gmail.com</Text>
            <Text style={[styles.profilePhone, { color: colors.textMuted }]}>+260 97 123 4567</Text>
          </View>

          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: colors.primary }]}
            onPress={() => console.log("Edit profile")}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="document-text-outline" size={24} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.textDark }]}>3</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Applications</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="bookmark-outline" size={24} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.textDark }]}>5</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Saved</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="checkmark-circle-outline" size={24} color="#10b981" />
            <Text style={[styles.statNumber, { color: colors.textDark }]}>1</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Approved</Text>
          </View>
        </View>

        {/* Rent Summary */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark, marginBottom: 12, paddingHorizontal: 16 }]}>Rent Summary</Text>
          <View style={[styles.rentSummaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.rentSummaryHeader}>
              <View>
                <Text style={[styles.rentSummaryMonth, { color: colors.textMuted }]}>{rentSummary.currentMonth}</Text>
                <Text style={[styles.rentSummaryAmount, { color: colors.textDark }]}>{rentSummary.amountDue}</Text>
              </View>
              <View style={[styles.rentSummaryStatusBadge, { 
                backgroundColor: rentSummary.status === "paid" ? "#10b98120" : 
                                rentSummary.status === "overdue" ? "#ef444420" : "#f59e0b20"
              }]}>
                <Text style={[styles.rentSummaryStatusText, { 
                  color: rentSummary.status === "paid" ? "#10b981" : 
                         rentSummary.status === "overdue" ? "#ef4444" : "#f59e0b"
                }]}>
                  {rentSummary.status.charAt(0).toUpperCase() + rentSummary.status.slice(1)}
                </Text>
              </View>
            </View>
            <View style={styles.rentSummaryDetails}>
              <View style={styles.rentSummaryDetailRow}>
                <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
                <Text style={[styles.rentSummaryDetailText, { color: colors.textMuted }]}>
                  Due: {rentSummary.dueDate}
                </Text>
              </View>
              <View style={styles.rentSummaryDetailRow}>
                <Ionicons name="checkmark-circle-outline" size={16} color="#10b981" />
                <Text style={[styles.rentSummaryDetailText, { color: colors.textMuted }]}>
                  Last paid: {rentSummary.lastPayment} on {rentSummary.lastPaymentDate}
                </Text>
              </View>
              <View style={styles.rentSummaryDetailRow}>
                <Ionicons name="cash-outline" size={16} color={colors.primary} />
                <Text style={[styles.rentSummaryDetailText, { color: colors.textMuted }]}>
                  Total paid: {rentSummary.totalPaid}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map(renderMenuItem)}
        </View>

        {/* Change Password Section */}
        <View style={[styles.changePasswordSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.togglePasswordButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowPasswordChange((prev) => !prev)}
          >
            <Text style={styles.togglePasswordButtonText}>
              {showPasswordChange ? "Cancel" : "Change Password"}
            </Text>
          </TouchableOpacity>

          {showPasswordChange && (
            <View style={styles.passwordChangeForm}>
              <TextInput
                style={[styles.passwordInput, { borderColor: colors.border }]}
                placeholder="Current Password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                value={oldPassword}
                onChangeText={setOldPassword}
              />
              <TextInput
                style={[styles.passwordInput, { borderColor: colors.border }]}
                placeholder="New Password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <TouchableOpacity
                style={[styles.changePasswordButton, { backgroundColor: colors.primary }]}
                onPress={handleChangePassword}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.changePasswordButtonText}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => {
            // Handle logout
            router.replace("/Login");
          }}
        >
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={[styles.logoutText, { color: "#ef4444" }]}>Logout</Text>
        </TouchableOpacity>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={[styles.versionText, { color: colors.textMuted }]}>Version 1.0.0</Text>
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
    fontWeight: "700",
  },
  settingsButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
  },
  profileHeader: {
    position: "relative",
    marginBottom: 16,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
  profileInfo: {
    alignItems: "center",
    marginBottom: 20,
  },
  profileName: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  profilePhone: {
    fontSize: 14,
  },
  editButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  editButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  menuSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuText: {
    fontSize: 16,
    fontWeight: "500",
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
  versionContainer: {
    alignItems: "center",
    paddingBottom: 16,
  },
  versionText: {
    fontSize: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  rentSummaryCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
  },
  rentSummaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  rentSummaryMonth: {
    fontSize: 14,
    marginBottom: 4,
  },
  rentSummaryAmount: {
    fontSize: 24,
    fontWeight: "700",
  },
  rentSummaryStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rentSummaryStatusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  rentSummaryDetails: {
    gap: 12,
  },
  rentSummaryDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rentSummaryDetailText: {
    fontSize: 14,
  },
  changePasswordSection: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  togglePasswordButton: {
    paddingVertical: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  togglePasswordButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  passwordChangeForm: {
    marginTop: 16,
  },
  passwordInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 12,
    fontSize: 14,
  },
  changePasswordButton: {
    paddingVertical: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 8,
  },
  changePasswordButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});

