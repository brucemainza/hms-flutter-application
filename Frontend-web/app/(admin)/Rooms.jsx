// app/(admin)/Rooms.jsx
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
import { getAssignedRooms } from "../../app/lib/api";

const filterTabs = ["All", "Occupied", "Vacant", "Maintenance"];

export default function Rooms() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await getAssignedRooms();
      setRooms(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = activeFilter === "All" 
    ? rooms 
    : rooms.filter(room => {
        if (activeFilter === "Occupied") return room.status === "occupied";
        if (activeFilter === "Vacant") return room.status === "vacant";
        if (activeFilter === "Maintenance") return room.status === "maintenance";
        return true;
      });

  const getStatusColor = (status) => {
    switch (status) {
      case "occupied":
        return "#10b981";
      case "vacant":
        return "#3b82f6";
      case "maintenance":
        return "#ef4444";
      default:
        return colors.textMuted;
    }
  };

  const renderRoomCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.roomCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() =>
        router.push({
          pathname: "/(admin)/RoomDetails",
          params: { roomId: item.id },
        })
      }
    >
      <View style={styles.roomHeader}>
        <View style={styles.roomInfo}>
          <Text style={[styles.roomName, { color: colors.textDark }]}>
            Room {item.roomNumber}
          </Text>
          <Text style={[styles.hostelName, { color: colors.textMuted }]}>
            {item.hostelName}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + "20" }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.roomDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="bed-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            {item.beds.length} bedspaces
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="person-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            {item.occupiedBeds} occupied • {item.vacantBeds} vacant
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textMuted }]}>
            Rent: {item.rentPerBed}/bed
          </Text>
        </View>
      </View>

      <View style={styles.bedList}>
        {item.beds.slice(0, 3).map((bed, index) => (
          <View key={index} style={styles.bedItem}>
            <Ionicons
              name="bed"
              size={16}
              color={bed.status === "occupied" ? "#10b981" : colors.textMuted}
            />
            <Text style={[styles.bedText, { color: colors.textMuted }]}>
              Bed {bed.number} ({bed.status})
            </Text>
          </View>
        ))}
        {item.beds.length > 3 && (
          <Text style={[styles.moreText, { color: colors.primary }]}>
            +{item.beds.length - 3} more
          </Text>
        )}
      </View>

      {item.status === "vacant" && (
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={(e) => {
            e.stopPropagation();
            router.push({
              pathname: "/(admin)/AssignTenant",
              params: { roomId: item.id },
            });
          }}
        >
          <Text style={styles.actionButtonText}>Assign Tenant</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>Rooms</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Manage rooms and bedspaces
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

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.summaryValue, { color: colors.textDark }]}>
            {rooms.length}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
            Total Rooms
          </Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.summaryValue, { color: "#10b981" }]}>
            {rooms.filter(r => r.status === "occupied").length}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
            Occupied
          </Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.summaryValue, { color: "#3b82f6" }]}>
            {rooms.filter(r => r.status === "vacant").length}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
            Vacant
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <FlatList
          data={filteredRooms}
          keyExtractor={(item) => item.id}
          renderItem={renderRoomCard}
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
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  title: { fontSize: 24, fontWeight: "700" },
  subtitle: { fontSize: 14, marginTop: 4 },
  filterContainer: { maxHeight: 50, marginBottom: 8 },
  filterContent: { paddingHorizontal: 16, gap: 8 },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabText: { fontSize: 14, fontWeight: "600" },
  summaryContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  summaryValue: { fontSize: 20, fontWeight: "700" },
  summaryLabel: { fontSize: 12, marginTop: 4 },
  scrollView: { flex: 1 },
  listContainer: { padding: 16 },
  roomCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  roomHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  roomInfo: { flex: 1 },
  roomName: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  hostelName: { fontSize: 14 },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontSize: 12, fontWeight: "600" },
  roomDetails: { marginBottom: 12, gap: 8 },
  detailRow: { flexDirection: "row", alignItems: "center" },
  detailText: { fontSize: 14, marginLeft: 6 },
  bedList: { marginBottom: 12 },
  bedItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  bedText: { fontSize: 12, marginLeft: 6 },
  moreText: { fontSize: 12, fontStyle: "italic" },
  actionButton: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  actionButtonText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});