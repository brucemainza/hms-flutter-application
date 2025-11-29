// app/(super_admin)/Profile.jsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

// Mock data - replace with actual API data
const landlordProfile = {
  name: "John Landlord",
  email: "john.landlord@example.com",
  phone: "+260 97 123 4567",
  businessName: "Zangalume Hostels",
  businessType: "Company",
  address: "Lusaka, Zambia",
  profileImage: null,
};

const menuItems = [
  { id: "1", icon: "person-outline", label: "Personal Details", screen: "/(super_admin)/PersonalDetails" },
  { id: "2", icon: "business-outline", label: "Business Details", screen: "/(super_admin)/BusinessDetails" },
  { id: "3", icon: "notifications-outline", label: "Notifications", screen: "/(super_admin)/Notifications" },
  { id: "4", icon: "help-circle-outline", label: "Help & Support", screen: "/(super_admin)/HelpSupport" },
  { id: "5", icon: "settings-outline", label: "Settings", screen: "/(super_admin)/Settings" },
];

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const handleLogout = () => {
    // Implement logout logic
    console.log("Logout");
    router.replace("/Login");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textDark }]}>Profile</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section */}
        <View style={[styles.profileSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.profileHeader}>
            {landlordProfile.profileImage ? (
              <Image
                source={{ uri: landlordProfile.profileImage }}
                style={[styles.profileImage, { borderColor: colors.primary }]}
              />
            ) : (
              <View style={[styles.profileImagePlaceholder, { backgroundColor: colors.primary + "20" }]}>
                <Ionicons name="person" size={40} color={colors.primary} />
              </View>
            )}
            <TouchableOpacity
              style={[styles.editImageButton, { backgroundColor: colors.primary }]}
              onPress={() => console.log("Edit profile image")}
            >
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={[styles.profileName, { color: colors.textDark }]}>{landlordProfile.name}</Text>
          <Text style={[styles.profileEmail, { color: colors.textMuted }]}>{landlordProfile.email}</Text>
          <Text style={[styles.profilePhone, { color: colors.textMuted }]}>{landlordProfile.phone}</Text>

          <View style={[styles.businessBadge, { backgroundColor: colors.primary + "20" }]}>
            <Ionicons name="business" size={16} color={colors.primary} />
            <Text style={[styles.businessText, { color: colors.primary }]}>
              {landlordProfile.businessName}
            </Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="business-outline" size={24} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.textDark }]}>5</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Hostels</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="bed-outline" size={24} color="#10b981" />
            <Text style={[styles.statNumber, { color: colors.textDark }]}>120</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Bedspaces</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="people-outline" size={24} color="#f59e0b" />
            <Text style={[styles.statNumber, { color: colors.textDark }]}>85</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Tenants</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push(item.screen)}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, { backgroundColor: colors.primary + "20" }]}>
                  <Ionicons name={item.icon} size={20} color={colors.primary} />
                </View>
                <Text style={[styles.menuLabel, { color: colors.textDark }]}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: "#ef444420", borderColor: "#ef4444" }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={[styles.logoutText, { color: "#ef4444" }]}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <LandlordBottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
  },
  profileHeader: {
    position: "relative",
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  editImageButton: {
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
  profileName: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 4,
  },
  profilePhone: {
    fontSize: 14,
    marginBottom: 12,
  },
  businessBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  businessText: {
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
    fontSize: 24,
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
    alignItems: "center",
    justifyContent: "space-between",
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
  menuLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginBottom: 24,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

