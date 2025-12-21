// app/(super_admin)/Hostels.jsx
import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  RefreshControl 
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import { getHostelBlocks, deleteHostelBlock } from "../../app/lib/api";

export default function Hostels() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHostels();
  }, []);

  const fetchHostels = async () => {
    try {
      const res = await getHostelBlocks();
      setHostels(res.data);
    } catch (e) {
      Alert.alert("Error", "Failed to load hostels");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHostels();
  };

  const renderHostelCard = ({ item }) => {
    const totalBedspaces = item.total_bedspaces || item.bedspace_count || 0;
    const occupiedBedspaces = totalBedspaces - (item.available_bedspaces || 0);
    const occupancyRate = totalBedspaces > 0 ? (occupiedBedspaces / totalBedspaces) : 0;
    
    return (
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => router.push(`/(super_admin)/HostelDetails?id=${item.id}`)}
        activeOpacity={0.7}
      >
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardInfo}>
            <Text style={[styles.hostelName, { color: colors.textDark }]}>{item.name}</Text>
            <View style={styles.locationContainer}>
              <Ionicons name="location-outline" size={14} color={colors.textMuted} />
              <Text style={[styles.locationText, { color: colors.textMuted }]}>{item.location || "No location set"}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: colors.primary + '15' }]}>
            <Text style={[styles.statusText, { color: colors.primary }]}>Active</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.iconBox, { backgroundColor: colors.primary + '10' }]}>
              <Ionicons name="door-outline" size={18} color={colors.primary} />
            </View>
            <View>
              <Text style={[styles.statValue, { color: colors.textDark }]}>{item.room_count || 0}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Rooms</Text>
            </View>
          </View>

          <View style={styles.statItem}>
            <View style={[styles.iconBox, { backgroundColor: '#10b98115' }]}>
              <Ionicons name="people-outline" size={18} color="#10b981" />
            </View>
            <View>
              <Text style={[styles.statValue, { color: colors.textDark }]}>{item.available_bedspaces || 0}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Available</Text>
            </View>
          </View>
        </View>

        {/* Occupancy Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressLabelRow}>
            <Text style={[styles.progressLabel, { color: colors.textMuted }]}>Occupancy Rate</Text>
            <Text style={[styles.progressPercent, { color: colors.primary }]}>{Math.round(occupancyRate * 100)}%</Text>
          </View>
          <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
            <View style={[styles.progressBarFill, { backgroundColor: colors.primary, width: `${occupancyRate * 100}%` }]} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header - Matching Profile/Home Style */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>Management</Text>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>My Hostels</Text>
        </View>
        <TouchableOpacity 
          style={[styles.addBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/(super_admin)/AddHostel")}
        >
          <Ionicons name="add" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={hostels}
          renderItem={renderHostelCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="business-outline" size={60} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No hostels registered yet</Text>
            </View>
          }
        />
      )}

      <LandlordBottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerSubtitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  addBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  
  listContent: { paddingHorizontal: 20, paddingBottom: 120 },
  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  cardInfo: { flex: 1 },
  hostelName: { fontSize: 18, fontWeight: '800', marginBottom: 4 },
  locationContainer: { flexDirection: 'row', alignItems: 'center' },
  locationText: { fontSize: 13, marginLeft: 4 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '800' },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '700' },
  statLabel: { fontSize: 11, fontWeight: '500' },

  progressContainer: { marginTop: 4 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 12, fontWeight: '600' },
  progressPercent: { fontSize: 12, fontWeight: '800' },
  progressBarBg: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 16, fontSize: 16, fontWeight: '500' },
});