/*
Overview:
- Super admin screen for browsing and managing hostels.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Lists hostels with search/filters and actions; routed via Expo Router.
*/

// app/(super_admin)/Hostels.jsx
import React, { useEffect, useState, useCallback } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  RefreshControl,
  ImageBackground,
  Dimensions,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import { getMyHostelBlocks, deleteHostelBlock } from "../../services/api";

const { width } = Dimensions.get("window");

export default function Hostels() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHostels = useCallback(async () => {
    try {
      const res = await getMyHostelBlocks();
      setHostels(res.data.results || res.data);
    } catch (e) {
      console.error('Error loading hostels:', e);
      Alert.alert("Error", "Failed to load hostels");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHostels();
  }, [fetchHostels]);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchHostels();
    }, [fetchHostels])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchHostels();
  }, [fetchHostels]);

  const renderHostelCard = ({ item }) => {
    console.log("Rendering hostel:", item.name, "bedspace_price:", item.bedspace_price, "price:", item.price);
    const totalBedspaces = item.total_bedspaces || item.bedspace_count || 0;
    const availableBedspaces = item.available_bedspaces || 0;
    const occupiedBedspaces = Math.max(0, totalBedspaces - availableBedspaces);
    const occupancyRate = totalBedspaces > 0 ? Math.round((occupiedBedspaces / totalBedspaces) * 100) : 0;
    const firstImage = Array.isArray(item.hostel_images) && item.hostel_images.length > 0 
      ? item.hostel_images[0] 
      : null;
    const genderPolicy = item.gender_policy || "co";
    const genderLabel = item.gender_policy_label || (genderPolicy === "male" ? "Male only" : genderPolicy === "female" ? "Female only" : "Co-boarding");
    
    const cardContent = (
      <LinearGradient 
        colors={["rgba(0,0,0,0.4)", "rgba(0,0,0,0.92)"]} 
        style={styles.cardGradient}
      >
        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: colors.primary + '20' }]}>
          <Text style={[styles.statusText, { color: colors.primary }]}>Active</Text>
        </View>

        {/* Bottom Content */}
        <View style={styles.cardBottomContent}>
          {/* Hostel Name & Location */}
          <View style={styles.cardTitleSection}>
            <View style={styles.cardTitleLeft}>
              <Text style={styles.hostelName}>{item.name}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-sharp" size={13} color="#ddd" />
                <Text style={styles.hostelLocation}>{item.location || "No location set"}</Text>
              </View>
            </View>
            <View style={styles.badgesColumn}>
              <View style={styles.genderBadge}>
                <Text style={styles.genderBadgeText}>{genderPolicy === "male" ? "Male" : genderPolicy === "female" ? "Female" : "Co-boarding"}</Text>
              </View>
              <View style={styles.occupancyBadge}>
                <Ionicons name="people" size={14} color="#fff" />
                <Text style={styles.occupancyText}>{occupiedBedspaces}</Text>
              </View>
            </View>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="grid-outline" size={18} color="#fff" />
              <Text style={styles.statValue}>{item.room_count || 0}</Text>
              <Text style={styles.statLabel}>Rooms</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="bed-outline" size={18} color="#fff" />
              <Text style={styles.statValue}>{totalBedspaces}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#10b981" />
              <Text style={styles.statValue}>{availableBedspaces}</Text>
              <Text style={styles.statLabel}>Available</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cash-outline" size={18} color="#fbbf24" />
              <Text style={styles.statValue}>K {item.bedspace_price || item.price || "0"}</Text>
              <Text style={styles.statLabel}>Price</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    );

    return (
      <TouchableOpacity 
        activeOpacity={0.9}
        onPress={() => router.push(`/(super_admin)/HostelDetails?id=${item.id}`)}
      >
        {firstImage ? (
          <ImageBackground
            source={{ uri: firstImage }}
            style={[styles.card, { overflow: 'hidden' }]}
            imageStyle={{ borderRadius: 24 }}
          >
            {cardContent}
          </ImageBackground>
        ) : (
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            {cardContent}
          </View>
        )}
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
    height: 290,
    borderRadius: 24,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  cardGradient: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  statusBadge: { 
    alignSelf: 'flex-start',
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  
  cardBottomContent: {
    gap: 6,
  },
  cardTitleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  cardTitleLeft: {
    flex: 1,
    gap: 4,
  },
  hostelName: { 
    fontSize: 22, 
    fontWeight: '800', 
    color: '#fff',
    marginBottom: 2,
  },
  locationRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4,
  },
  hostelLocation: { 
    fontSize: 13, 
    color: '#ddd',
  },
  occupancyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  occupancyText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#fff',
  },
  badgesColumn: {
    gap: 6,
    alignItems: 'flex-end',
  },
  genderBadge: {
    backgroundColor: 'rgba(236, 72, 153, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(236, 72, 153, 0.3)',
  },
  genderBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'capitalize',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    backdropFilter: 'blur(10px)',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#fff',
    marginTop: 3,
  },
  statLabel: {
    fontSize: 9,
    color: '#ddd',
    marginTop: 2,
    fontWeight: '600',
  },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 16, fontSize: 16, fontWeight: '500' },
});