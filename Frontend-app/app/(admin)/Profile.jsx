// app/(admin)/Profile.jsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import AdminBottomNav from "../../components/AdminBottomNav";

// Mock data (replace with API)
const adminProfile = {
  name: "Sarah Manager",
  email: "sarah.manager@example.com",
  phone: "+260 97 765 4321",
  role: "Hostel Administrator",
  assignedHostels: ["Zangalume BH", "Kalundu BH"],
  profileImage: null,
};

const menuItems = [
  { id: "1", icon: "person-outline", label: "Personal Details", screen: "/(admin)/PersonalDetails" },
  { id: "2", icon: "key-outline", label: "Change Password", screen: "/(admin)/ChangePassword" },
  { id: "3", icon: "notifications-outline", label: "Notifications", screen: "/(admin)/Notifications" },
  { id: "4", icon: "help-circle-outline", label: "Help & Support", screen: "/(admin)/HelpSupport" },
  { id: "5", icon: "settings-outline", label: "Settings", screen: "/(admin)/Settings" },
];

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const handleLogout = () => router.replace("/Login");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>
          Profile
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* PROFILE CARD */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.avatarWrapper}>
            {adminProfile.profileImage ? (
              <Image
                source={{ uri: adminProfile.profileImage }}
                style={[styles.profileImage, { borderColor: colors.primary }]}
              />
            ) : (
              <View
                style={[
                  styles.avatarPlaceholder,
                  { backgroundColor: colors.primary + "20" },
                ]}
              >
                <Ionicons name="person" size={48} color={colors.primary} />
              </View>
            )}

            <TouchableOpacity
              style={[styles.editIcon, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={[styles.name, { color: colors.textDark }]}>
            {adminProfile.name}
          </Text>
          <Text style={[styles.email, { color: colors.textMuted }]}>
            {adminProfile.email}
          </Text>
          <Text style={[styles.phone, { color: colors.textMuted }]}>
            {adminProfile.phone}
          </Text>

          <View
            style={[
              styles.roleBadge,
              { backgroundColor: colors.primary + "20" },
            ]}
          >
            <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
            <Text style={[styles.roleText, { color: colors.primary }]}>
              {adminProfile.role}
            </Text>
          </View>
        </View>

        {/* ASSIGNED HOSTELS */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>
            Assigned Hostels
          </Text>
          <View style={styles.hostelsList}>
            {adminProfile.assignedHostels.map((hostel, index) => (
              <View
                key={index}
                style={[
                  styles.hostelBadge,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Ionicons name="business" size={16} color={colors.primary} />
                <Text style={[styles.hostelText, { color: colors.textDark }]}>
                  {hostel}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* MENU */}
        <Text style={[styles.sectionTitle, { color: colors.textDark, marginHorizontal: 16 }]}>
          Account Settings
        </Text>

        <View style={{ paddingHorizontal: 16 }}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.menuItem,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={() => router.push(item.screen)}
            >
              <View style={styles.menuLeft}>
                <View
                  style={[
                    styles.menuIcon,
                    { backgroundColor: colors.primary + "20" },
                  ]}
                >
                  <Ionicons name={item.icon} size={20} color={colors.primary} />
                </View>
                <Text style={[styles.menuLabel, { color: colors.textDark }]}>
                  {item.label}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* LOGOUT */}
        <TouchableOpacity
          style={[styles.logoutButton, { borderColor: "#ef4444" }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={[styles.logoutText]}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <AdminBottomNav />
    </View>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
  headerTitle: { fontSize: 24, fontWeight: "700" },
  profileCard: {
    marginHorizontal: 16,
    marginTop: 10,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
  },
  avatarWrapper: { position: "relative", marginBottom: 12 },
  profileImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
  },
  avatarPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
  },
  editIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  name: { fontSize: 20, fontWeight: "700" },
  email: { marginTop: 4, fontSize: 14 },
  phone: { marginBottom: 10, fontSize: 14 },
  roleBadge: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
    alignItems: "center",
  },
  roleText: { fontSize: 14, fontWeight: "600" },
  section: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  hostelsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  hostelBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  hostelText: { fontSize: 14 },
  menuItem: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  menuLeft: { flexDirection: "row", alignItems: "center" },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuLabel: { fontSize: 16, fontWeight: "600" },
  logoutButton: {
    marginHorizontal: 16,
    marginTop: 10,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ef4444",
  },
});