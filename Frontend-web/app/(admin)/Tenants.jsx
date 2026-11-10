// app/(admin)/Tenants.jsx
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
import { getAssignedTenants } from "../../app/lib/api";

const filterTabs = ["All", "Active", "Pending", "Overdue"];

export default function Tenants() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      const res = await getAssignedTenants();
      setTenants(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredTenants = activeFilter === "All" 
    ? tenants 
    : tenants.filter(tenant => {
        if (activeFilter === "Active") return tenant.status === "active";
        if (activeFilter === "Pending") return tenant.status === "pending";
        if (activeFilter === "Overdue") return tenant.status === "overdue";
        return true;
      });

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "#10b981";
      case "pending":
        return "#f59e0b";
      case "overdue":
        return "#ef4444";
      default:
        return colors.textMuted;
    }
  };

  const renderTenantCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.tenantCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() =>
        router.push({
          pathname: "/(admin)/TenantDetails",
          params: { tenantId: item.id },
        })
      }
    >
      <View style={styles.tenantHeader}>
        <View style={styles.tenantInfo}>
          <Text style={[styles.tenantName, { color: colors.textDark }]}>
            {item.name}
          </Text>
          <Text style={[styles.tenantContact, { color: colors.textMuted }]}>
            {item.phone}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "20" }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.tenantDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="business-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            {item.hostelName}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="home-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            Room {item.roomNumber} • Bed {item.bedNumber}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            Check-in: {item.checkInDate}
          </Text>
        </View>
      </View>

      {item.status === "pending" && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary + "20" }]}
            onPress={(e) => {
              e.stopPropagation();
              // Handle assign room
              router.push({
                pathname: "/(admin)/AssignRoom",
                params: { tenantId: item.id },
              });
            }}
          >
            <Ionicons name="bed-outline" size={18} color={colors.primary} />
            <Text style={[styles.buttonText, { color: colors.primary }]}>
              Assign Room
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>Tenants</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {filteredTenants.length} {filteredTenants.length === 1 ? "tenant" : "tenants"}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(admin)/AddTenant")}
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
          data={filteredTenants}
          keyExtractor={(item) => item.id}
          renderItem={renderTenantCard}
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
  tenantCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  tenantHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  tenantInfo: { flex: 1 },
  tenantName: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  tenantContact: { fontSize: 14 },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontSize: 12, fontWeight: "600" },
  tenantDetails: { marginBottom: 12, gap: 8 },
  detailRow: { flexDirection: "row", alignItems: "center" },
  detailText: { fontSize: 14, marginLeft: 6 },
  actionButtons: { flexDirection: "row", gap: 8, marginTop: 8 },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  buttonText: { fontSize: 14, fontWeight: "600" },
});