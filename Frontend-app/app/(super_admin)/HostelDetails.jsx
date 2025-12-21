import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Image,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import { getHostelBlock } from "../lib/api";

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
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDetail() {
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
      } catch (e) {
        setError("Failed to load hostel details");
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id]);

  const nextImage = () => {
    if (!images.length) return;
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    if (!images.length) return;
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const availableBedspaces = hostel?.available_bedspaces ?? 0;
  const totalBedspaces = hostel?.total_bedspaces ?? hostel?.bedspace_count ?? 0;
  const occupiedBedspaces = hostel?.occupied_bedspaces ?? Math.max(0, totalBedspaces - availableBedspaces);
  const occupancyRate = totalBedspaces > 0 ? Math.round((occupiedBedspaces / totalBedspaces) * 100) : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: 8 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Hostel Details</Text>
        <View style={{ width: 24 }} />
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          {/* Images */}
          <View style={[styles.imageContainer, { backgroundColor: colors.inputBackground }]}> 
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

          {/* Title & Location */}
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

          {/* Stats */}
          <View style={[styles.section, styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}> 
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Overview</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Rooms</Text>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{hostel?.room_count ?? 0}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total bedspaces</Text>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{totalBedspaces}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Available</Text>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{availableBedspaces}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Occupied</Text>
                <Text style={[styles.statValue, { color: colors.textDark }]}>{occupiedBedspaces}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Min price</Text>
                <Text style={[styles.statValue, { color: colors.textDark }]}>
                  {hostel?.min_price ? `K ${hostel.min_price}` : "N/A"}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Occupancy</Text>
                <Text style={[styles.statValue, { color: colors.primary }]}>{occupancyRate}%</Text>
              </View>
            </View>
          </View>

          {/* Tags */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Tags</Text>
            <View style={styles.tagsRow}>
              {(Array.isArray(hostel?.hostel_feature_tags) ? hostel.hostel_feature_tags : []).map((tag, idx) => (
                <View key={idx} style={[styles.tag, { backgroundColor: colors.inputBackground }]}>
                  <Text style={[styles.tagText, { color: colors.textDark }]}>{tag}</Text>
                </View>
              ))}
              {(!hostel?.hostel_feature_tags || hostel.hostel_feature_tags.length === 0) && (
                <Text style={{ color: colors.textMuted }}>No tags</Text>
              )}
            </View>
          </View>

          {/* Features */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Key Features</Text>
            {hostel?.hostel_features ? (
              <Text style={[styles.paragraph, { color: colors.textDark }]}>{hostel.hostel_features}</Text>
            ) : (
              <Text style={{ color: colors.textMuted }}>No features listed.</Text>
            )}
          </View>

          {/* Rules */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Rules</Text>
            {hostel?.rules ? (
              <Text style={[styles.paragraph, { color: colors.textDark }]}>{hostel.rules}</Text>
            ) : (
              <Text style={{ color: colors.textMuted }}>No rules listed.</Text>
            )}
          </View>

          {/* Terms */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Terms</Text>
            {hostel?.hostel_terms ? (
              <Text style={[styles.paragraph, { color: colors.textDark }]}>{hostel.hostel_terms}</Text>
            ) : (
              <Text style={{ color: colors.textMuted }}>No terms listed.</Text>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  imageContainer: {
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
  section: { paddingHorizontal: 16, marginBottom: 16 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "800", marginBottom: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: "700" },
  locationRow: { flexDirection: "row", alignItems: "center" },
  locationText: { marginLeft: 4, fontSize: 14 },
  card: { borderWidth: 1, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  statItem: { width: (width - 16 * 2 - 12 * 2) / 2, padding: 8 },
  statLabel: { fontSize: 12, marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: "700" },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  tagText: { fontSize: 12, fontWeight: "600" },
  paragraph: { fontSize: 14, lineHeight: 20 },
});
