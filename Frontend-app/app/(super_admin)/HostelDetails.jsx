/*
Overview:
- Super admin screen for viewing a hostel’s details.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Displays hostel info, media, and actions; routed via Expo Router.
*/

import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Image,
  ImageBackground,
  Alert,
  RefreshControl,
} from "react-native";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import { getHostelBlock, getLandlordApplications, getActiveTenants } from "../../services/api";

const { width } = Dimensions.get("window");

export default function HostelDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [hostel, setHostel] = useState(null);
  const [images, setImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [occupants, setOccupants] = useState([]);
  const [loadingOccupants, setLoadingOccupants] = useState(false);

  const fetchHostelData = useCallback(async () => {
    if (!id) {
      setError("Hostel id is missing");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const blockId = parseInt(id, 10);
      const res = await getHostelBlock(blockId);
      const data = res?.data || null;
      setHostel(data);
      setImages(Array.isArray(data?.hostel_images) ? data.hostel_images : []);
      setCurrentImageIndex(0);

      // Fetch occupants
      fetchOccupants(blockId);
    } catch (e) {
      setError("Failed to load hostel details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchHostelData();
  }, [fetchHostelData]);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchHostelData();
    }, [fetchHostelData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchHostelData();
    } catch (e) {
      console.error('Error refreshing hostel:', e);
    } finally {
      setRefreshing(false);
    }
  }, [fetchHostelData]);

  const fetchOccupants = async (blockId) => {
    try {
      setLoadingOccupants(true);
      // Fetch active (PAID) tenants for this block
      const res = await getActiveTenants(blockId);
      const tenants = res?.data || [];
      setOccupants(tenants);
    } catch (e) {
      console.log("Failed to fetch active tenants", e);
      setOccupants([]);
    } finally {
      setLoadingOccupants(false);
    }
  };



  const parseList = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [data];
      } catch {
        return [data];
      }
    }
    return [];
  };

  const nextImage = () => {
    if (!images.length) return;
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    if (!images.length) return;
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const totalBedspaces = hostel?.total_bedspaces ?? hostel?.bedspace_count ?? 0;
  // Use specific occupants count for this block (PAID applications)
  const occupiedBedspaces = occupants.length;
  const availableBedspaces = Math.max(0, totalBedspaces - occupiedBedspaces);
  const occupancyRate = totalBedspaces > 0 ? Math.round((occupiedBedspaces / totalBedspaces) * 100) : 0;
  const genderLabel = hostel?.gender_policy_label || (hostel?.gender_policy === "male" ? "Male only" : hostel?.gender_policy === "female" ? "Female only" : "Co-boarding");

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: 8 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Hostel Details</Text>
        <TouchableOpacity 
          style={[styles.editBtn, { backgroundColor: colors.card }]}
          onPress={() => router.push(`/(super_admin)/EditHostel?id=${id}&hasOccupants=${occupiedBedspaces > 0}`)}
        >
          <Ionicons name="pencil" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.primary} />
          <Text style={{ marginTop: 12, color: colors.textDark }}>{error}</Text>
        </View>
      ) : !hostel ? (
        <View style={styles.center}>
          <Text style={{ color: colors.textDark }}>Hostel not found.</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}>
          {/* Hero Image Section */}
          <View style={[styles.heroContainer, { backgroundColor: colors.inputBackground }]}>
            <TouchableOpacity style={[styles.navArrow, styles.leftArrow]} onPress={prevImage}>
              <Ionicons name="chevron-back" size={22} color={colors.textDark} />
            </TouchableOpacity>

            <View style={styles.imageInner}>
              {images.length > 0 ? (
                <Image
                  source={{ uri: images[currentImageIndex] }}
                  style={styles.image}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="images-outline" size={48} color={colors.textMuted} />
              )}
            </View>

            <TouchableOpacity style={[styles.navArrow, styles.rightArrow]} onPress={nextImage}>
              <Ionicons name="chevron-forward" size={22} color={colors.textDark} />
            </TouchableOpacity>
          </View>

          <View style={styles.pagination}>
            {(images.length > 0 ? images : [1]).map((_, idx) => (
              <View
                key={idx}
                style={[styles.dot, { backgroundColor: idx === currentImageIndex ? colors.textDark : colors.border }]}
              />
            ))}
          </View>

          {/* Title & Location Section */}
          <View style={styles.section}>
            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: colors.textDark }]}>{hostel?.name}</Text>
              <View style={[styles.badge, { backgroundColor: colors.primary + "15" }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>Active</Text>
              </View>
            </View>
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={16} color={colors.textMuted} />
              <Text style={[styles.locationText, { color: colors.textMuted }]}>
                {hostel?.location || "No location set"}
              </Text>
            </View>
          </View>

          {/* Stats Grid Card */}
          <View style={[styles.section, styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Overview</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statBlock}>
                <View style={[styles.statIcon, { backgroundColor: colors.primary + "20" }]}>
                  <Ionicons name="home-outline" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{hostel?.room_count ?? 0}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Rooms</Text>
              </View>

              <View style={styles.statBlock}>
                <View style={[styles.statIcon, { backgroundColor: "#fbbf2415" }]}>
                  <Ionicons name="bed-outline" size={20} color="#fbbf24" />
                </View>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{totalBedspaces}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total</Text>
              </View>

              <View style={styles.statBlock}>
                <View style={[styles.statIcon, { backgroundColor: "#10b98120" }]}>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#10b981" />
                </View>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{availableBedspaces}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Available</Text>
              </View>

              <View style={styles.statBlock}>
                <View style={[styles.statIcon, { backgroundColor: "#ef444420" }]}>
                  <Ionicons name="people-outline" size={20} color="#ef4444" />
                </View>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{occupiedBedspaces}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Occupied</Text>
              </View>

              <View style={styles.statBlock}>
                <View style={[styles.statIcon, { backgroundColor: colors.primary + "20" }]}>
                  <Ionicons name="cash-outline" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.statValue, { color: colors.textDark }]}>K {hostel?.bedspace_price ?? 0}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Price</Text>
              </View>

              <View style={styles.statBlock}>
                <View style={[styles.statIcon, { backgroundColor: colors.primary + "20" }]}>
                  <Ionicons name="stats-chart-outline" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{occupancyRate}%</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Occupancy</Text>
              </View>

              <View style={styles.statBlock}>
                <View style={[styles.statIcon, { backgroundColor: "#93c5fd20" }]}>
                  <Ionicons name="people-outline" size={20} color="#60a5fa" />
                </View>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{genderLabel}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Gender Type</Text>
              </View>
            </View>
          </View>

          {/* Caretaker Information */}
          {(hostel?.caretaker_name || hostel?.caretaker_phone) && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Caretaker</Text>
              <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.caretakerRow}>
                  <View style={[styles.caretakerIcon, { backgroundColor: colors.primary + "20" }]}>
                    <Ionicons name="person-outline" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.caretakerInfo}>
                    {hostel.caretaker_name && (
                      <View style={styles.caretakerItem}>
                        <Ionicons name="person" size={14} color={colors.textMuted} />
                        <Text style={[styles.caretakerText, { color: colors.textDark }]}>{hostel.caretaker_name}</Text>
                      </View>
                    )}
                    {hostel.caretaker_phone && (
                      <View style={styles.caretakerItem}>
                        <Ionicons name="call" size={14} color={colors.textMuted} />
                        <Text style={[styles.caretakerText, { color: colors.textDark }]}>{hostel.caretaker_phone}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Features Section */}
          {hostel?.hostel_features && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Key Features</Text>
              <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.paragraph, { color: colors.textDark }]}>{hostel.hostel_features}</Text>
              </View>
            </View>
          )}

          {/* Rules Section */}
          {hostel?.rules && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Rules</Text>
              <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {parseList(hostel.rules).map((rule, idx) => (
                  <View key={idx} style={styles.listItem}>
                    <Text style={[styles.listNumber, { color: colors.textMuted }]}>{idx + 1}.</Text>
                    <Text style={[styles.listText, { color: colors.textDark }]}>{rule}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Terms Section */}
          {hostel?.hostel_terms && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Terms & Conditions</Text>
              <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {parseList(hostel.hostel_terms).map((term, idx) => (
                  <View key={idx} style={styles.listItem}>
                    <Text style={[styles.listNumber, { color: colors.textMuted }]}>{idx + 1}.</Text>
                    <Text style={[styles.listText, { color: colors.textDark }]}>{term}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Tags/Features Section */}
          {hostel?.hostel_feature_tags && hostel.hostel_feature_tags.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Amenities</Text>
              <View style={styles.tagsRow}>
                {hostel.hostel_feature_tags.map((tag, idx) => (
                  <View key={idx} style={[styles.tag, { backgroundColor: colors.primary + "20" }]}>
                    <Ionicons name="checkmark-circle" size={12} color={colors.primary} />
                    <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Occupants Section */}
          <View style={styles.section}>
            <View style={styles.occupantsHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Occupied Bedspaces</Text>
              <View style={[styles.occupantsBadge, { backgroundColor: "#ef444420" }]}>
                <Text style={[styles.occupantsBadgeText, { color: "#ef4444" }]}>{occupants.length}</Text>
              </View>
            </View>

            {loadingOccupants ? (
              <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 12 }} />
            ) : occupants.length > 0 ? (
              <View style={styles.occupantsList}>
                {occupants.map((occupant, idx) => (
                  <View 
                    key={idx} 
                    style={[styles.occupantCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={styles.occupantLeft}>
                      <View style={[styles.occupantAvatar, { backgroundColor: colors.primary }]}>
                        <Text style={styles.occupantAvatarText}>
                          {(occupant.applicant?.name || occupant.applicant_name || "U").charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.occupantInfo}>
                        <Text style={[styles.occupantName, { color: colors.textDark }]}>
                          {occupant.applicant?.name || occupant.applicant_name || "Unknown Tenant"}
                        </Text>
                        <Text style={[styles.occupantDetail, { color: colors.textMuted }]}>
                          {occupant.applicant?.email || "No email"}
                        </Text>
                        <Text style={[styles.occupantDetail, { color: colors.textMuted }]}>
                          {occupant.applicant?.phone || occupant.applicant?.phone_number || "No phone"}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.occupantRight}>
                      <View style={[styles.statusBadgeSmall, { backgroundColor: "#10b98120" }]}>
                        <Text style={[styles.statusBadgeTextSmall, { color: "#10b981" }]}>
                          PAID
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="people-outline" size={32} color={colors.textMuted} />
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>No occupied bedspaces</Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    padding: 6,
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  
  heroContainer: {
    marginHorizontal: 16,
    marginTop: 8,
    height: 240,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  imageInner: { flex: 1, width: "100%", justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: "100%" },
  navArrow: {
    position: "absolute",
    padding: 8,
    zIndex: 1,
    top: "45%",
  },
  leftArrow: { left: 10 },
  rightArrow: { right: 10 },
  
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 12,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  
  section: { paddingHorizontal: 16, marginBottom: 20 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  title: { fontSize: 26, fontWeight: "800" },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  locationText: { fontSize: 14 },
  
  statsCard: { borderWidth: 1, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 12 },
  statsGrid: { 
    flexDirection: "row", 
    flexWrap: "wrap", 
    gap: 12,
    justifyContent: "space-between",
  },
  statBlock: { 
    width: (width - 16 * 2 - 12 * 2) / 3,
    alignItems: "center",
    gap: 6,
  },
  statIcon: { 
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  statValue: { fontSize: 16, fontWeight: "700" },
  statLabel: { fontSize: 11, fontWeight: "500" },
  
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  
  infoCard: { 
    borderWidth: 1, 
    borderRadius: 12, 
    padding: 12,
  },
  paragraph: { fontSize: 14, lineHeight: 20 },
  listItem: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 8,
  },
  listNumber: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 25,
  },
  listText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  tag: { 
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 16,
    gap: 4,
  },
  tagText: { fontSize: 12, fontWeight: "600" },

  // Occupants Section
  occupantsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  occupantsBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  occupantsBadgeText: {
    fontSize: 13,
    fontWeight: "800",
  },
  occupantsList: {
    gap: 10,
  },
  occupantCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  occupantLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  occupantAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  occupantAvatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  occupantInfo: {
    flex: 1,
    gap: 2,
  },
  occupantName: {
    fontSize: 14,
    fontWeight: "700",
  },
  occupantDetail: {
    fontSize: 11,
  },
  occupantRight: {
    alignItems: "center",
  },
  statusBadgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeTextSmall: {
    fontSize: 10,
    fontWeight: "700",
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 32,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: "500",
  },
  // Caretaker styles
  caretakerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  caretakerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  caretakerInfo: {
    flex: 1,
    gap: 8,
  },
  caretakerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  caretakerText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
