// app/(admin)/AdminHome.jsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import AdminBottomNav from "../../components/AdminBottomNav";
import { getAssignedHostels, getAdminStats } from "../../app/lib/api";

export default function AdminHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [hostels, setHostels] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hostelsRes, statsRes] = await Promise.all([
        getAssignedHostels(),
        getAdminStats(),
      ]);
      setHostels(hostelsRes.data);
      setStats(statsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View>
          <Text style={[styles.headerSub, { color: colors.textMuted }]}>
            Welcome back
          </Text>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>
            Hostel Manager
          </Text>
        </View>

        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons
            name="notifications-outline"
            size={26}
            color={colors.textDark}
          />
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* ASSIGNED HOSTELS */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>
            Your Hostels
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
            {hostels.length} assigned
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingHorizontal: 16, marginBottom: 20 }}
          contentContainerStyle={styles.hostelScroll}
        >
          {hostels.map((hostel) => (
            <TouchableOpacity
              key={hostel.id}
              style={[
                styles.hostelCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={() =>
                router.push({
                  pathname: "/(admin)/HostelDetails",
                  params: { hostelId: hostel.id },
                })
              }
            >
              <View style={styles.hostelCardHeader}>
                <Ionicons name="business" size={28} color={colors.primary} />
                <View style={styles.hostelCardBadge}>
                  <Text style={[styles.hostelCardBadgeText, { color: "#fff" }]}>
                    {hostel.status === "active" ? "Active" : "Inactive"}
                  </Text>
                </View>
              </View>
              <Text
                style={[styles.hostelCardName, { color: colors.textDark }]}
                numberOfLines={1}
              >
                {hostel.name}
              </Text>
              <Text
                style={[styles.hostelCardLocation, { color: colors.textMuted }]}
              >
                {hostel.address}
              </Text>
              <View style={styles.hostelCardStats}>
                <View style={styles.hostelStat}>
                  <Ionicons name="bed-outline" size={14} color={colors.primary} />
                  <Text style={[styles.hostelStatText, { color: colors.textDark }]}>
                    {hostel.occupied}/{hostel.totalBedspaces}
                  </Text>
                </View>
                <Text style={[styles.hostelStatText, { color: colors.primary }]}>
                  {Math.round((hostel.occupied / hostel.totalBedspaces) * 100)}%
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* QUICK STATS */}
        {stats && (
          <View style={styles.grid}>
            <SummaryCard
              label="Tenants"
              value={stats.totalTenants}
              icon="people-outline"
              iconColor={colors.primary}
            />
            <SummaryCard
              label="Rooms"
              value={stats.totalRooms}
              icon="home-outline"
              iconColor="#10b981"
            />
            <SummaryCard
              label="Pending Requests"
              value={stats.pendingRequests}
              icon="document-text-outline"
              iconColor="#f59e0b"
            />
            <SummaryCard
              label="Maintenance"
              value={stats.activeMaintenance}
              icon="build-outline"
              iconColor="#ef4444"
            />
          </View>
        )}

        {/* QUICK ACTIONS */}
        <Text style={[styles.sectionTitle, { color: colors.textDark, marginHorizontal: 16 }]}>
          Quick Actions
        </Text>
        <View style={styles.quickGrid}>
          <QuickAction
            label="Add Tenant"
            icon="person-add-outline"
            onPress={() => router.push("/(admin)/AddTenant")}
            colors={colors}
          />
          <QuickAction
            label="Maintenance"
            icon="construct-outline"
            onPress={() => router.push("/(admin)/Maintenance")}
            colors={colors}
          />
          <QuickAction
            label="Rooms"
            icon="bed-outline"
            onPress={() => router.push("/(admin)/Rooms")}
            colors={colors}
          />
          <QuickAction
            label="Announcements"
            icon="megaphone-outline"
            onPress={() => router.push("/(admin)/Announcements")}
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
          {stats?.recentActivity?.map((item) => (
            <ActivityItem key={item.id} item={item} colors={colors} />
          ))}
        </View>
      </ScrollView>

      <AdminBottomNav />
    </View>
  );
}

/* ---------------- REUSABLE COMPONENTS ---------------- */
function SummaryCard({ label, value, icon, iconColor }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
      <View style={[styles.iconCircle, { backgroundColor: iconColor + "20" }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <Text style={[styles.value, { color: colors.textDark }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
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
    new: "#3b82f6",
    completed: "#10b981",
    warning: "#f59e0b",
  };

  return (
    <View style={[styles.activityItem, { backgroundColor: colors.card }]}>
      <View
        style={[
          styles.activityIcon,
          { backgroundColor: statusColors[item.type] + "20" },
        ]}
      >
        <Ionicons
          name={
            item.icon === "person"
              ? "person-outline"
              : item.icon === "build"
              ? "build-outline"
              : "document-text-outline"
          }
          size={20}
          color={statusColors[item.type]}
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
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: "absolute",
    top: 4,
    right: 4,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  sectionSubtitle: { fontSize: 14, marginTop: 2 },
  hostelScroll: { gap: 12 },
  hostelCard: {
    width: 200,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  hostelCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  hostelCardBadge: {
    backgroundColor: "#10b981",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  hostelCardBadgeText: { fontSize: 10, fontWeight: "600" },
  hostelCardName: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  hostelCardLocation: {
    fontSize: 12,
    marginBottom: 12,
  },
  hostelCardStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hostelStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  hostelStatText: { fontSize: 12 },
  grid: {
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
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