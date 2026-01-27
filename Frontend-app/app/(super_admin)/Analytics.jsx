/*
Overview:
- Super admin screen for viewing platform analytics.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Presents metrics and insights for admins; routed via Expo Router.
*/

// app/(super_admin)/Analytics.jsx
import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

// Mock data - replace with actual API data
const occupancyData = {
  current: 85,
  total: 120,
  percentage: 71,
  trend: "+5%", // compared to last month
};

const revenueData = {
  thisMonth: "K 85,000",
  lastMonth: "K 78,000",
  trend: "+9%",
  averagePerBedspace: "K 708",
};

const monthlyRevenue = [
  { month: "Jun", amount: 72000 },
  { month: "Jul", amount: 75000 },
  { month: "Aug", amount: 78000 },
  { month: "Sep", amount: 78000 },
  { month: "Oct", amount: 85000 },
];

const occupancyByHostel = [
  { name: "Zangalume BH", occupied: 28, total: 36, percentage: 78 },
  { name: "Kalundu BH", occupied: 20, total: 24, percentage: 83 },
  { name: "Kamloops BH", occupied: 35, total: 45, percentage: 78 },
  { name: "Kalingalinga BH", occupied: 2, total: 15, percentage: 13 },
];

const timePeriods = ["Week", "Month", "Quarter", "Year"];

export default function Analytics() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [activePeriod, setActivePeriod] = useState("Month");

  // Simple bar chart representation
  const maxRevenue = Math.max(...monthlyRevenue.map(r => r.amount));
  const chartHeight = 120;

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>Analytics</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Business insights & trends</Text>
        </View>
      </View>

      {/* Time Period Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.periodContainer}
        contentContainerStyle={styles.periodContent}
      >
        {timePeriods.map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodTab,
              activePeriod === period && { backgroundColor: colors.primary },
              { borderColor: colors.border },
            ]}
            onPress={() => setActivePeriod(period)}
          >
            <Text
              style={[
                styles.periodTabText,
                { color: activePeriod === period ? "#fff" : colors.textDark },
              ]}
            >
              {period}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Occupancy Overview */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Occupancy Overview</Text>
          <View style={[styles.overviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.overviewHeader}>
              <View>
                <Text style={[styles.overviewLabel, { color: colors.textMuted }]}>Current Occupancy</Text>
                <Text style={[styles.overviewValue, { color: colors.textDark }]}>
                  {occupancyData.current} / {occupancyData.total}
                </Text>
                <Text style={[styles.overviewPercentage, { color: colors.primary }]}>
                  {occupancyData.percentage}%
                </Text>
              </View>
              <View style={[styles.trendBadge, { backgroundColor: "#10b98120" }]}>
                <Ionicons name="trending-up" size={16} color="#10b981" />
                <Text style={[styles.trendText, { color: "#10b981" }]}>{occupancyData.trend}</Text>
              </View>
            </View>
            {/* Progress Bar */}
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${occupancyData.percentage}%`,
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Revenue Overview */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Revenue Overview</Text>
          <View style={[styles.revenueCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.revenueRow}>
              <View>
                <Text style={[styles.revenueLabel, { color: colors.textMuted }]}>This Month</Text>
                <Text style={[styles.revenueValue, { color: colors.textDark }]}>
                  {revenueData.thisMonth}
                </Text>
              </View>
              <View style={[styles.trendBadge, { backgroundColor: "#10b98120" }]}>
                <Ionicons name="trending-up" size={16} color="#10b981" />
                <Text style={[styles.trendText, { color: "#10b981" }]}>{revenueData.trend}</Text>
              </View>
            </View>
            <View style={styles.revenueDetails}>
              <View style={styles.revenueDetailItem}>
                <Text style={[styles.revenueDetailLabel, { color: colors.textMuted }]}>Last Month</Text>
                <Text style={[styles.revenueDetailValue, { color: colors.textDark }]}>
                  {revenueData.lastMonth}
                </Text>
              </View>
              <View style={styles.revenueDetailItem}>
                <Text style={[styles.revenueDetailLabel, { color: colors.textMuted }]}>Avg per Bedspace</Text>
                <Text style={[styles.revenueDetailValue, { color: colors.textDark }]}>
                  {revenueData.averagePerBedspace}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Revenue Chart */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Monthly Revenue Trend</Text>
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.chartContainer}>
              {monthlyRevenue.map((item, index) => {
                const barHeight = (item.amount / maxRevenue) * chartHeight;
                return (
                  <View key={index} style={styles.barContainer}>
                    <View style={styles.barWrapper}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: barHeight,
                            backgroundColor: colors.primary,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barLabel, { color: colors.textMuted }]}>{item.month}</Text>
                    <Text style={[styles.barValue, { color: colors.textDark }]}>
                      K {Math.round(item.amount / 1000)}k
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Occupancy by Hostel */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Occupancy by Hostel</Text>
          {occupancyByHostel.map((hostel, index) => (
            <View
              key={index}
              style={[styles.hostelOccupancyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.hostelOccupancyHeader}>
                <Text style={[styles.hostelName, { color: colors.textDark }]}>{hostel.name}</Text>
                <Text style={[styles.hostelPercentage, { color: colors.primary }]}>
                  {hostel.percentage}%
                </Text>
              </View>
              <View style={styles.hostelOccupancyDetails}>
                <Text style={[styles.hostelOccupancyText, { color: colors.textMuted }]}>
                  {hostel.occupied} / {hostel.total} bedspaces
                </Text>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${hostel.percentage}%`,
                        backgroundColor: hostel.percentage > 70 ? "#10b981" : hostel.percentage > 40 ? "#f59e0b" : "#ef4444",
                      },
                    ]}
                  />
                </View>
              </View>
            </View>
          ))}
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
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  periodContainer: {
    maxHeight: 50,
    marginBottom: 8,
  },
  periodContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  periodTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  periodTabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  overviewCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  overviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  overviewLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  overviewValue: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  overviewPercentage: {
    fontSize: 18,
    fontWeight: "600",
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: "600",
  },
  progressBarContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  revenueCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  revenueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  revenueLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  revenueValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  revenueDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  revenueDetailItem: {
    flex: 1,
  },
  revenueDetailLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  revenueDetailValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  chartCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    height: 180,
    marginTop: 16,
  },
  barContainer: {
    flex: 1,
    alignItems: "center",
  },
  barWrapper: {
    height: 120,
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  bar: {
    width: 30,
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  barValue: {
    fontSize: 10,
    fontWeight: "600",
  },
  hostelOccupancyCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  hostelOccupancyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  hostelName: {
    fontSize: 16,
    fontWeight: "600",
  },
  hostelPercentage: {
    fontSize: 18,
    fontWeight: "700",
  },
  hostelOccupancyDetails: {
    marginBottom: 8,
  },
  hostelOccupancyText: {
    fontSize: 14,
  },
});




