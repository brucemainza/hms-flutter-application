// app/(admin)/Maintenance.jsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import AdminBottomNav from "../../components/AdminBottomNav";
import { getAssignedMaintenance } from "../../app/lib/api";

const filterTabs = ["All", "Pending", "In Progress", "Completed"];
const priorityColors = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981",
};

export default function Maintenance() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await getAssignedMaintenance();
      setRequests(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = activeFilter === "All"
    ? requests
    : requests.filter(req => {
        if (activeFilter === "Pending") return req.status === "pending";
        if (activeFilter === "In Progress") return req.status === "in_progress";
        if (activeFilter === "Completed") return req.status === "completed";
        return true;
      });

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#f59e0b";
      case "in_progress":
        return "#3b82f6";
      case "completed":
        return "#10b981";
      default:
        return colors.textMuted;
    }
  };

  const getIssueIcon = (issueType) => {
    switch (issueType) {
      case "plumbing":
        return "water-outline";
      case "electrical":
        return "flash-outline";
      case "hvac":
        return "snow-outline";
      case "furniture":
        return "bed-outline";
      default:
        return "build-outline";
    }
  };

  const renderRequestCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.requestCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() =>
        router.push({
          pathname: "/(admin)/MaintenanceDetails",
          params: { requestId: item.id },
        })
      }
    >
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <View style={styles.tenantRow}>
            <Text style={[styles.tenantName, { color: colors.textDark }]}>
              {item.tenantName}
            </Text>
            <View style={[styles.priorityBadge, { backgroundColor: priorityColors[item.priority] + "20" }]}>
              <Text style={[styles.priorityText, { color: priorityColors[item.priority] }]}>
                {item.priority.toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={[styles.locationText, { color: colors.textMuted }]}>
            {item.hostelName} • Room {item.roomNumber}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "20" }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.replace("_", " ").toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.issueSection}>
        <View style={styles.issueTypeRow}>
          <View style={[styles.issueIcon, { backgroundColor: colors.primary + "20" }]}>
            <Ionicons name={getIssueIcon(item.issueType)} size={20} color={colors.primary} />
          </View>
          <Text style={[styles.issueType, { color: colors.textDark }]}>
            {item.issueType.charAt(0).toUpperCase() + item.issueType.slice(1)}
          </Text>
        </View>
        <Text style={[styles.issueDescription, { color: colors.textMuted }]}>
          {item.description}
        </Text>
      </View>

      <View style={styles.requestFooter}>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            Reported: {item.reportedDate}
          </Text>
        </View>
        
        {item.status === "pending" && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary + "20" }]}
              onPress={(e) => {
                e.stopPropagation();
                // Mark as in progress
              }}
            >
              <Ionicons name="play" size={16} color={colors.primary} />
              <Text style={[styles.actionButtonText, { color: colors.primary }]}>
                Start
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: "#10b98120" }]}
              onPress={(e) => {
                e.stopPropagation();
                // Mark as completed
              }}
            >
              <Ionicons name="checkmark" size={16} color="#10b981" />
              <Text style={[styles.actionButtonText, { color: "#10b981" }]}>
                Complete
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>Maintenance</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {filteredRequests.length} {filteredRequests.length === 1 ? "request" : "requests"}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(admin)/NewMaintenance")}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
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
          data={filteredRequests}
          keyExtractor={(item) => item.id}
          renderItem={renderRequestCard}
          scrollEnabled={false}
          contentContainerStyle={styles.listContainer}
        />
      </ScrollView>

      <AdminBottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  title: { fontSize: 24, fontWeight: "700" },
  subtitle: { fontSize: 14, marginTop: 4 },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  filterContainer: { maxHeight: 50, marginBottom: 8 },
  filterContent: { paddingHorizontal: 16, gap: 8 },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabText: { fontSize: 14, fontWeight: "600" },
  scrollView: { flex: 1 },
  listContainer: { padding: 16 },
  requestCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  requestInfo: { flex: 1 },
  tenantRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  },
  tenantName: { fontSize: 18, fontWeight: "700" },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: { fontSize: 10, fontWeight: "700" },
  locationText: { fontSize: 14 },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontSize: 10, fontWeight: "600" },
  issueSection: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  issueTypeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  issueIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  issueType: { fontSize: 16, fontWeight: "600" },
  issueDescription: { fontSize: 14, lineHeight: 20 },
  requestFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  dateRow: { flexDirection: "row", alignItems: "center" },
  dateText: { fontSize: 12, marginLeft: 4 },
  actionButtons: { flexDirection: "row", gap: 8 },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  actionButtonText: { fontSize: 12, fontWeight: "600" },
});