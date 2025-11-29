// app/(super_admin)/Applications.jsx
import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

// Mock data - replace with actual API data
const applications = [
  {
    id: "1",
    tenantName: "John Doe",
    hostelName: "Zangalume BH",
    roomNumber: "Room 12",
    bedNumber: "Bed 3",
    appliedDate: "2024-10-15",
    status: "pending",
    monthlyRent: "K 1,200",
  },
  {
    id: "2",
    tenantName: "Jane Smith",
    hostelName: "Kalundu BH",
    roomNumber: "Room 5",
    bedNumber: "Bed 1",
    appliedDate: "2024-10-14",
    status: "approved",
    monthlyRent: "K 1,900",
  },
  {
    id: "3",
    tenantName: "Mary Johnson",
    hostelName: "Kamloops BH",
    roomNumber: "Room 8",
    bedNumber: "Bed 2",
    appliedDate: "2024-10-13",
    status: "rejected",
    monthlyRent: "K 1,100",
  },
  {
    id: "4",
    tenantName: "Peter Williams",
    hostelName: "Zangalume BH",
    roomNumber: "Room 10",
    bedNumber: "Bed 4",
    appliedDate: "2024-10-12",
    status: "pending",
    monthlyRent: "K 1,200",
  },
];

const filterTabs = ["All", "Pending", "Approved", "Rejected"];

export default function Applications() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredApplications = activeFilter === "All" 
    ? applications 
    : applications.filter(app => app.status === activeFilter.toLowerCase());

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#f59e0b";
      case "approved":
        return "#10b981";
      case "rejected":
        return "#ef4444";
      default:
        return colors.textMuted;
    }
  };

  const renderApplicationCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.applicationCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push({
        pathname: "/(super_admin)/ApplicationDetails",
        params: { applicationId: item.id }
      })}
    >
      <View style={styles.applicationHeader}>
        <View style={styles.applicationInfo}>
          <Text style={[styles.tenantName, { color: colors.textDark }]}>{item.tenantName}</Text>
          <Text style={[styles.hostelInfo, { color: colors.textMuted }]}>
            {item.hostelName} • {item.roomNumber} • {item.bedNumber}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "20" }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.applicationDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            Applied: {item.appliedDate}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            Monthly Rent: {item.monthlyRent}
          </Text>
        </View>
      </View>

      {item.status === "pending" && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.approveButton, { backgroundColor: "#10b981" }]}
            onPress={(e) => {
              e.stopPropagation();
              console.log("Approve application", item.id);
            }}
          >
            <Ionicons name="checkmark" size={18} color="#fff" />
            <Text style={styles.buttonText}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.rejectButton, { backgroundColor: "#ef4444" }]}
            onPress={(e) => {
              e.stopPropagation();
              console.log("Reject application", item.id);
            }}
          >
            <Ionicons name="close" size={18} color="#fff" />
            <Text style={styles.buttonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>Applications</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {filteredApplications.length} {filteredApplications.length === 1 ? "application" : "applications"}
          </Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {filterTabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.filterTab,
              activeFilter === tab && { backgroundColor: colors.primary },
              { borderColor: colors.border },
            ]}
            onPress={() => setActiveFilter(tab)}
          >
            <Text
              style={[
                styles.filterTabText,
                { color: activeFilter === tab ? "#fff" : colors.textDark },
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <FlatList
          data={filteredApplications}
          keyExtractor={(item) => item.id}
          renderItem={renderApplicationCard}
          scrollEnabled={false}
          contentContainerStyle={styles.listContainer}
        />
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
  filterContainer: {
    maxHeight: 50,
    marginBottom: 8,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
  },
  applicationCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  applicationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  applicationInfo: {
    flex: 1,
  },
  tenantName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  hostelInfo: {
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
  applicationDetails: {
    marginBottom: 12,
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailText: {
    fontSize: 14,
    marginLeft: 6,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  approveButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  rejectButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});

