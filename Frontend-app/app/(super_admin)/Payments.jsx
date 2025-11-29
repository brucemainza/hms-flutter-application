// app/(super_admin)/Payments.jsx
import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

// Mock data - replace with actual API data
const paymentStats = {
  totalRevenue: "K 102,000",
  monthlyRevenue: "K 85,000",
  pendingPayments: "K 17,000",
  paidThisMonth: "K 68,000",
};

const recentPayments = [
  {
    id: "1",
    tenantName: "John Doe",
    hostelName: "Zangalume BH",
    amount: "K 1,200",
    date: "2024-10-15",
    status: "paid",
    method: "Mobile Money",
  },
  {
    id: "2",
    tenantName: "Jane Smith",
    hostelName: "Kalundu BH",
    amount: "K 1,900",
    date: "2024-10-14",
    status: "paid",
    method: "Bank Transfer",
  },
  {
    id: "3",
    tenantName: "Mary Johnson",
    hostelName: "Kamloops BH",
    amount: "K 1,100",
    date: "2024-10-13",
    status: "pending",
    method: "Cash",
  },
  {
    id: "4",
    tenantName: "Peter Williams",
    hostelName: "Zangalume BH",
    amount: "K 1,200",
    date: "2024-10-12",
    status: "overdue",
    method: "Mobile Money",
  },
];

const pendingPayments = recentPayments.filter(p => p.status === "pending" || p.status === "overdue");

export default function Payments() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState("Overview");

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "#10b981";
      case "pending":
        return "#f59e0b";
      case "overdue":
        return "#ef4444";
      default:
        return colors.textMuted;
    }
  };

  const renderPaymentCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.paymentCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push({
        pathname: "/(super_admin)/PaymentDetails",
        params: { paymentId: item.id }
      })}
    >
      <View style={styles.paymentHeader}>
        <View style={styles.paymentInfo}>
          <Text style={[styles.tenantName, { color: colors.textDark }]}>{item.tenantName}</Text>
          <Text style={[styles.hostelName, { color: colors.textMuted }]}>{item.hostelName}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "20" }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.paymentDetails}>
        <View style={styles.amountRow}>
          <Text style={[styles.amountLabel, { color: colors.textMuted }]}>Amount</Text>
          <Text style={[styles.amountValue, { color: colors.textDark }]}>{item.amount}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>{item.date}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="card-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>{item.method}</Text>
        </View>
      </View>

      {item.status === "paid" && (
        <TouchableOpacity
          style={[styles.receiptButton, { backgroundColor: colors.primary + "20" }]}
          onPress={(e) => {
            e.stopPropagation();
            console.log("Download receipt", item.id);
          }}
        >
          <Ionicons name="download-outline" size={18} color={colors.primary} />
          <Text style={[styles.receiptButtonText, { color: colors.primary }]}>Download Receipt</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>Payments</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Financial overview</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "Overview" && { borderBottomWidth: 2, borderBottomColor: colors.primary },
          ]}
          onPress={() => setActiveTab("Overview")}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === "Overview" ? colors.primary : colors.textMuted },
            ]}
          >
            Overview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "History" && { borderBottomWidth: 2, borderBottomColor: colors.primary },
          ]}
          onPress={() => setActiveTab("History")}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === "History" ? colors.primary : colors.textMuted },
            ]}
          >
            History
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "Overview" ? (
          <>
            {/* Revenue Summary Cards */}
            <View style={styles.summaryContainer}>
              <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.summaryHeader}>
                  <Ionicons name="cash-outline" size={24} color={colors.primary} />
                  <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total Revenue</Text>
                </View>
                <Text style={[styles.summaryValue, { color: colors.textDark }]}>{paymentStats.totalRevenue}</Text>
              </View>

              <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.summaryHeader}>
                  <Ionicons name="calendar-outline" size={24} color="#10b981" />
                  <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>This Month</Text>
                </View>
                <Text style={[styles.summaryValue, { color: colors.textDark }]}>{paymentStats.monthlyRevenue}</Text>
              </View>
            </View>

            <View style={styles.summaryContainer}>
              <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.summaryHeader}>
                  <Ionicons name="time-outline" size={24} color="#f59e0b" />
                  <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Pending</Text>
                </View>
                <Text style={[styles.summaryValue, { color: colors.textDark }]}>{paymentStats.pendingPayments}</Text>
              </View>

              <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.summaryHeader}>
                  <Ionicons name="checkmark-circle-outline" size={24} color="#10b981" />
                  <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Paid</Text>
                </View>
                <Text style={[styles.summaryValue, { color: colors.textDark }]}>{paymentStats.paidThisMonth}</Text>
              </View>
            </View>

            {/* Pending Payments */}
            {pendingPayments.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Pending Payments</Text>
                <FlatList
                  data={pendingPayments}
                  keyExtractor={(item) => item.id}
                  renderItem={renderPaymentCard}
                  scrollEnabled={false}
                  contentContainerStyle={styles.listContainer}
                />
              </View>
            )}
          </>
        ) : (
          <View style={styles.listContainer}>
            <FlatList
              data={recentPayments}
              keyExtractor={(item) => item.id}
              renderItem={renderPaymentCard}
              scrollEnabled={false}
            />
          </View>
        )}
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
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  tabText: {
    fontSize: 16,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  summaryContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 12,
    marginLeft: 8,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  listContainer: {
    padding: 16,
  },
  paymentCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  paymentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  tenantName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  hostelName: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  paymentDetails: {
    marginBottom: 12,
    gap: 8,
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  amountLabel: {
    fontSize: 14,
  },
  amountValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailText: {
    fontSize: 14,
    marginLeft: 6,
  },
  receiptButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
    marginTop: 8,
  },
  receiptButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
});

