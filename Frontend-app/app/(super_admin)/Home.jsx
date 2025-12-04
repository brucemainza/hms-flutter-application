// --- Modernized Landlord Home Page ---
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

const recentActivity = [
  { id: "1", type: "application", message: "New application from John Doe for Zangalume BH", time: "2 hours ago", status: "pending" },
  { id: "2", type: "payment", message: "Payment received from Jane Smith - K 1,200", time: "5 hours ago", status: "success" },
  { id: "3", type: "maintenance", message: "Maintenance request from Room 12", time: "1 day ago", status: "warning" },
  { id: "4", type: "application", message: "Application approved for Mary Johnson", time: "2 days ago", status: "success" },
];


export default function LandlordHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View>
          <Text style={[styles.headerSub, { color: colors.textMuted }]}>
            Welcome back
          </Text>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>
            Landlord Dashboard
          </Text>
        </View>

        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons name="notifications-outline" size={26} color={colors.textDark} />
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 110,
        }}
      >
        {/* SUMMARY GRID */}
        <View style={styles.grid}>
          <SummaryCard
            label="Total Hostels"
            value="5"
            icon="business-outline"
            iconColor={colors.primary}
          />
          <SummaryCard
            label="Bedspaces"
            value="120"
            icon="bed-outline"
            iconColor="#10b981"
          />
          <SummaryCard
            label="Occupied"
            value="85"
            icon="people-outline"
            iconColor="#f59e0b"
          />
          <SummaryCard
            label="Vacant"
            value="35"
            icon="bed-outline"
            iconColor="#ef4444"
          />
        </View>

        {/* REVENUE + APPLICATIONS */}
        <View style={styles.row}>
          <LargeCard
            title="Monthly Revenue"
            value="K 102,000"
            icon="cash-outline"
            color={colors.primary}
          />
          <LargeCard
            title="Applications"
            value="12"
            icon="document-text-outline"
            color="#f59e0b"
          />
        </View>

        {/* QUICK ACTIONS */}
        <Text style={[styles.sectionTitle, { color: colors.textDark }]}>
          Quick Actions
        </Text>
        <View style={styles.quickGrid}>
          <QuickAction
            label="Add Hostel"
            icon="add-circle-outline"
            onPress={() => router.push("/(super_admin)/Hostels")}
            colors={colors}
          />
          <QuickAction
            label="Add Room"
            icon="bed-outline"
            onPress={() => router.push("/(super_admin)/Hostels")}
            colors={colors}
          />
          <QuickAction
            label="Applications"
            icon="document-text-outline"
            onPress={() => router.push("/(super_admin)/Applications")}
            colors={colors}
          />
          <QuickAction
            label="Announcement"
            icon="megaphone-outline"
            onPress={() => {}}
            colors={colors}
          />
        </View>

        {/* RECENT ACTIVITY */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>
            Recent Activity
          </Text>
          <TouchableOpacity>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          {recentActivity.map((item) => (
            <ActivityItem key={item.id} item={item} colors={colors} />
          ))}
        </View>
      </ScrollView>

      <LandlordBottomNav />
    </View>
  );
}

/* ---------------- REUSABLE COMPONENTS ---------------- */

function SummaryCard({ label, value, icon, iconColor }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: iconColor + "20" },
        ]}
      >
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <Text style={[styles.value, { color: colors.textDark }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

function LargeCard({ title, value, icon, color }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.largeCard, { backgroundColor: colors.card }]}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.largeCardTitle, { color: colors.textMuted }]}>
        {title}
      </Text>
      <Text style={[styles.largeCardValue, { color }]}>{value}</Text>
    </View>
  );
}

function QuickAction({ label, icon, onPress, colors }) {
  return (
    <TouchableOpacity
      style={[styles.quickAction, { backgroundColor: colors.card }]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={26} color={colors.primary} />
      <Text style={[styles.quickText, { color: colors.textDark }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function ActivityItem({ item, colors }) {
  const statusColors = {
    pending: "#f59e0b",
    success: "#10b981",
    warning: "#ef4444",
  };

  return (
    <View
      style={[
        styles.activityItem,
        { backgroundColor: colors.card },
      ]}
    >
      <View
        style={[
          styles.activityIcon,
          { backgroundColor: statusColors[item.status] + "20" },
        ]}
      >
        <Ionicons
          name={
            item.type === "payment"
              ? "cash-outline"
              : item.type === "maintenance"
              ? "build-outline"
              : "document-text-outline"
          }
          size={20}
          color={statusColors[item.status]}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={[styles.activityMessage, { color: colors.textDark }]}>
          {item.message}
        </Text>
        <Text style={[styles.activityTime, { color: colors.textMuted }]}>
          {item.time}
        </Text>
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerSub: { fontSize: 13 },
  headerTitle: { fontSize: 22, fontWeight: "700" },
  headerIcon: { padding: 6, position: "relative" },
  dot: { width: 8, height: 8, borderRadius: 4, position: "absolute", top: 4, right: 4 },

  grid: {
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  summaryCard: {
    width: "48%",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  value: { fontSize: 24, fontWeight: "700" },
  label: { fontSize: 13 },

  row: {
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  largeCard: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    elevation: 2,
  },
  largeCardTitle: { fontSize: 14, marginTop: 8 },
  largeCardValue: { fontSize: 22, fontWeight: "700", marginTop: 4 },

  sectionTitle: { marginLeft: 16, fontSize: 18, fontWeight: "700", marginBottom: 12 },

  quickGrid: {
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  quickAction: {
    width: "47%",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    elevation: 1,
  },
  quickText: { marginTop: 8, fontSize: 14, fontWeight: "600" },

  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  seeAll: { fontSize: 14, fontWeight: "600" },

  activityItem: {
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    marginBottom: 12,
    elevation: 1,
  },
  activityIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityMessage: { fontSize: 14, fontWeight: "500" },
  activityTime: { fontSize: 12 },
});
