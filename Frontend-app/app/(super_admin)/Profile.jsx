// --- Modernized Landlord Profile Page ---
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
import LandlordBottomNav from "../../components/LandlordBottomNav";

// Mock data (replace with API)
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
            {landlordProfile.profileImage ? (
              <Image
                source={{ uri: landlordProfile.profileImage }}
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
            {landlordProfile.name}
          </Text>
          <Text style={[styles.email, { color: colors.textMuted }]}>
            {landlordProfile.email}
          </Text>
          <Text style={[styles.phone, { color: colors.textMuted }]}>
            {landlordProfile.phone}
          </Text>

          <View
            style={[
              styles.businessBadge,
              { backgroundColor: colors.primary + "20" },
            ]}
          >
            <Ionicons name="business" size={16} color={colors.primary} />
            <Text style={[styles.businessText, { color: colors.primary }]}>
              {landlordProfile.businessName}
            </Text>
          </View>
        </View>

        {/* STATS SECTION */}
        <View style={styles.statsRow}>
          <ProfileStat
            value="5"
            label="Hostels"
            icon="business-outline"
            iconColor={colors.primary}
          />
          <ProfileStat
            value="120"
            label="Bedspaces"
            icon="bed-outline"
            iconColor="#10b981"
          />
          <ProfileStat
            value="85"
            label="Tenants"
            icon="people-outline"
            iconColor="#f59e0b"
          />
        </View>

        {/* MENU */}
        <Text style={[styles.sectionTitle, { color: colors.textDark }]}>
          Settings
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

      <LandlordBottomNav />
    </View>
  );
}

/* ---------------- Reusable Components ---------------- */

function ProfileStat({ value, label, icon, iconColor }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Ionicons name={icon} size={22} color={iconColor} />
      <Text style={[styles.statValue, { color: colors.textDark }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>
        {label}
      </Text>
    </View>
  );
}

/* ---------------- Styles ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    paddingHorizontal: 18,
    paddingBottom: 20,
    alignItems: "center",
    marginTop: 10,
  },
  headerTitle: { fontSize: 24, fontWeight: "700" },

  /* PROFILE CARD */
  profileCard: {
    marginHorizontal: 16,
    marginTop: 10,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    elevation: 2,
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

  businessBadge: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  businessText: { fontSize: 14, fontWeight: "600" },

  /* STATS */
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 20,
    gap: 14,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 16,
    alignItems: "center",
    elevation: 1,
  },
  statValue: { fontSize: 22, fontWeight: "700", marginTop: 8 },
  statLabel: { fontSize: 12 },

  /* MENU */
  sectionTitle: {
    marginLeft: 16,
    marginBottom: 12,
    marginTop: 10,
    fontSize: 18,
    fontWeight: "700",
  },

  menuItem: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    elevation: 1,
  },

  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  menuLabel: { fontSize: 16, fontWeight: "600" },

  /* LOGOUT */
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
