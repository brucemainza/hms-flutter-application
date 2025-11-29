// app/(super_admin)/Home.jsx
import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

// Mock data - replace with actual API data
const summaryStats = {
  totalHostels: 5,
  totalRooms: 45,
  totalBedspaces: 120,
  occupiedBedspaces: 85,
  vacantBedspaces: 35,
  monthlyRevenue: "K 102,000",
  pendingApplications: 12,
};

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

  const renderActivityItem = ({ item }) => {
    const getIcon = () => {
      switch (item.type) {
        case "application":
          return "document-text-outline";
        case "payment":
          return "cash-outline";
        case "maintenance":
          return "build-outline";
        default:
          return "information-circle-outline";
      }
    };

    const getStatusColor = () => {
      switch (item.status) {
        case "pending":
          return "#f59e0b";
        case "success":
          return "#10b981";
        case "warning":
          return "#ef4444";
        default:
          return colors.primary;
      }
    };

    return (
      <View style={[styles.activityItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.activityIcon, { backgroundColor: getStatusColor() + "20" }]}>
          <Ionicons name={getIcon()} size={20} color={getStatusColor()} />
        </View>
        <View style={styles.activityContent}>
          <Text style={[styles.activityMessage, { color: colors.textDark }]}>{item.message}</Text>
          <Text style={[styles.activityTime, { color: colors.textMuted }]}>{item.time}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>Welcome back!</Text>
          <Text style={[styles.userName, { color: colors.textDark }]}>Landlord Dashboard</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
          <View style={[styles.notificationBadge, { backgroundColor: colors.primary }]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.summaryIcon, { backgroundColor: colors.primary + "20" }]}>
              <Ionicons name="business-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.summaryNumber, { color: colors.textDark }]}>{summaryStats.totalHostels}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total Hostels</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.summaryIcon, { backgroundColor: "#10b98120" }]}>
              <Ionicons name="bed-outline" size={24} color="#10b981" />
            </View>
            <Text style={[styles.summaryNumber, { color: colors.textDark }]}>{summaryStats.totalBedspaces}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total Bedspaces</Text>
          </View>
        </View>

        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.summaryIcon, { backgroundColor: "#f59e0b20" }]}>
              <Ionicons name="people-outline" size={24} color="#f59e0b" />
            </View>
            <Text style={[styles.summaryNumber, { color: colors.textDark }]}>{summaryStats.occupiedBedspaces}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Occupied</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.summaryIcon, { backgroundColor: "#ef444420" }]}>
              <Ionicons name="bed-outline" size={24} color="#ef4444" />
            </View>
            <Text style={[styles.summaryNumber, { color: colors.textDark }]}>{summaryStats.vacantBedspaces}</Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Vacant</Text>
          </View>
        </View>

        {/* Revenue & Applications Card */}
        <View style={styles.largeCard}>
          <View style={[styles.largeCardItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.largeCardHeader}>
              <Ionicons name="cash-outline" size={24} color={colors.primary} />
              <Text style={[styles.largeCardTitle, { color: colors.textDark }]}>Monthly Revenue</Text>
            </View>
            <Text style={[styles.largeCardValue, { color: colors.primary }]}>{summaryStats.monthlyRevenue}</Text>
          </View>

          <View style={[styles.largeCardItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.largeCardHeader}>
              <Ionicons name="document-text-outline" size={24} color="#f59e0b" />
              <Text style={[styles.largeCardTitle, { color: colors.textDark }]}>Pending Applications</Text>
            </View>
            <Text style={[styles.largeCardValue, { color: "#f59e0b" }]}>{summaryStats.pendingApplications}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/(super_admin)/Hostels")}
            >
              <Ionicons name="add-circle-outline" size={28} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.textDark }]}>Add Hostel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/(super_admin)/Hostels")}
            >
              <Ionicons name="bed-outline" size={28} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.textDark }]}>Add Room</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/(super_admin)/Applications")}
            >
              <Ionicons name="document-text-outline" size={28} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.textDark }]}>View Applications</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => console.log("Send Announcement")}
            >
              <Ionicons name="megaphone-outline" size={28} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.textDark }]}>Announcement</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.activityList}>
            {recentActivity.map((item) => (
              <View key={item.id}>
                {renderActivityItem({ item })}
              </View>
            ))}
          </View>
        </View>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  userName: {
    fontSize: 22,
    fontWeight: "700",
  },
  notificationButton: {
    position: "relative",
    padding: 8,
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  scrollView: {
    flex: 1,
  },
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginHorizontal: 4,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
  },
  largeCard: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  largeCardItem: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  largeCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  largeCardTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  largeCardValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
  },
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
  },
  actionButton: {
    width: "47%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },
  activityList: {
    paddingHorizontal: 16,
  },
  activityItem: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityMessage: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
  },
});

