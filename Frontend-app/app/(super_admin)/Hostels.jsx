// app/(super_admin)/Hostels.jsx
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import { getHostelBlocks, createHostelBlock, deleteHostelBlock } from "../../app/lib/api";

export default function Hostels() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchHostels();
  }, []);

  const fetchHostels = async () => {
    try {
      setLoading(true);
      const res = await getHostelBlocks();
      setHostels(res.data);
    } catch (e) {
      console.error(e);
      Alert.alert("Failed to load hostels");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHostel = async () => {
    try {
      setCreating(true);
      // prompt for hostel name or use modal form; for now simple example
      const payload = { name: "New Hostel", location: "Location" };
      await createHostelBlock(payload);
      await fetchHostels();
    } catch (e) {
      Alert.alert("Failed to create hostel");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (blockId) => {
    try {
      await deleteHostelBlock(blockId);
      await fetchHostels();
    } catch (e) {
      Alert.alert("Failed to delete hostel");
    }
  };

  const renderHostelCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.hostelCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push({
        pathname: "/(super_admin)/HostelDetails",
        params: { hostelId: item.id }
      })}
    >
      <View style={styles.hostelHeader}>
        <View style={styles.hostelInfo}>
          <Text style={[styles.hostelName, { color: colors.textDark }]}>{item.name}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.hostelAddress, { color: colors.textMuted }]}>{item.address}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === "active" ? "#10b98120" : "#f59e0b20" }]}>
          <Text style={[styles.statusText, { color: item.status === "active" ? "#10b981" : "#f59e0b" }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Ionicons name="bed-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.statText, { color: colors.textMuted }]}>
            {item.totalBedspaces} Bedspaces
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="home-outline" size={16} color={colors.textMuted} />
          <Text style={[styles.statText, { color: colors.textMuted }]}>
            {item.totalRooms} Rooms
          </Text>
        </View>
      </View>

      <View style={styles.occupancyRow}>
        <View style={styles.occupancyItem}>
          <Text style={[styles.occupancyLabel, { color: colors.textMuted }]}>Occupied</Text>
          <Text style={[styles.occupancyValue, { color: "#10b981" }]}>{item.occupied}</Text>
        </View>
        <View style={styles.occupancyItem}>
          <Text style={[styles.occupancyLabel, { color: colors.textMuted }]}>Vacant</Text>
          <Text style={[styles.occupancyValue, { color: "#ef4444" }]}>{item.vacant}</Text>
        </View>
        <View style={styles.occupancyItem}>
          <Text style={[styles.occupancyLabel, { color: colors.textMuted }]}>Rent</Text>
          <Text style={[styles.occupancyValue, { color: colors.primary }]}>{item.monthlyRent}</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary + "20" }]}
          onPress={(e) => {
            e.stopPropagation();
            console.log("Edit hostel", item.id);
          }}
        >
          <Ionicons name="create-outline" size={18} color={colors.primary} />
          <Text style={[styles.actionBtnText, { color: colors.primary }]}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.inputBackground }]}
          onPress={(e) => {
            e.stopPropagation();
            router.push({
              pathname: "/(super_admin)/HostelDetails",
              params: { hostelId: item.id }
            });
          }}
        >
          <Ionicons name="eye-outline" size={18} color={colors.textDark} />
          <Text style={[styles.actionBtnText, { color: colors.textDark }]}>View Details</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>My Hostels</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {hostels.length} {hostels.length === 1 ? "hostel" : "hostels"} registered
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(super_admin)/AddHostel")}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Quick Access Tabs */}
      <View style={styles.quickAccessContainer}>
        <TouchableOpacity
          style={[styles.quickAccessTab, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/(super_admin)/Maintenance")}
        >
          <Ionicons name="construct-outline" size={24} color={colors.primary} />
          <Text style={[styles.quickAccessText, { color: colors.textDark }]}>Maintenance</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickAccessTab, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/(super_admin)/Analytics")}
        >
          <Ionicons name="bar-chart-outline" size={24} color={colors.primary} />
          <Text style={[styles.quickAccessText, { color: colors.textDark }]}>Analytics</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <FlatList
          data={hostels}
          keyExtractor={(item) => item.id}
          renderItem={renderHostelCard}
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  quickAccessContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  quickAccessTab: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quickAccessText: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
  },
  scrollView: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
  },
  hostelCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  hostelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  hostelInfo: {
    flex: 1,
  },
  hostelName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  hostelAddress: {
    fontSize: 12,
    marginLeft: 4,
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
  statsRow: {
    flexDirection: "row",
    marginBottom: 12,
    gap: 16,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  statText: {
    fontSize: 12,
    marginLeft: 4,
  },
  occupancyRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
    marginBottom: 12,
  },
  occupancyItem: {
    alignItems: "center",
  },
  occupancyLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  occupancyValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
});

