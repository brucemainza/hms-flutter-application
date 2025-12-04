// app/Saved.jsx
import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";
import { getMyApplications } from "../../app/lib/api";

const savedHostels = [
  {
    id: "1",
    name: "Kalingalinga BH",
    price: "K 1,000",
    beds: 6,
    availableBeds: 2,
    rating: 4.0,
    reviews: 20,
    distance: "20 mins",
    savedDate: "2 days ago",
    bedspaceStatus: "limited", // available, limited, full
    image: null,
  },
  {
    id: "2",
    name: "Zangalume BH",
    price: "K 1,200",
    beds: 6,
    availableBeds: 0,
    rating: 4.5,
    reviews: 36,
    distance: "15 mins",
    savedDate: "1 week ago",
    bedspaceStatus: "full", // available, limited, full
    image: null,
  },
  {
    id: "3",
    name: "Kalundu Bh",
    price: "K 1,900",
    beds: 2,
    availableBeds: 2,
    rating: 5.0,
    reviews: 54,
    distance: "10 mins",
    savedDate: "3 days ago",
    bedspaceStatus: "available", // available, limited, full
    image: null,
  },
];

export default function Saved() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [savedItems, setSavedItems] = useState(savedHostels);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyApplications();
  }, []);

  const fetchMyApplications = async () => {
    try {
      setLoading(true);
      const res = await getMyApplications();
      setApplications(res.data);
    } catch (e) {
      console.error(e);
      Alert.alert("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const removeSaved = (id) => {
    setSavedItems(savedItems.filter((item) => item.id !== id));
  };

  const renderHostelCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.hostelCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push("/Searchview")}
    >
      <View style={[styles.hostelImage, { backgroundColor: colors.inputBackground }]}>
        <Ionicons name="images-outline" size={32} color={colors.textMuted} />
      </View>

      <View style={styles.hostelInfo}>
        <View style={styles.hostelHeader}>
          <View style={styles.hostelTitleSection}>
            <Text style={[styles.hostelName, { color: colors.textDark }]}>{item.name}</Text>
            <Text style={[styles.savedDate, { color: colors.textMuted }]}>Saved {item.savedDate}</Text>
          </View>
          <TouchableOpacity
            style={styles.unsaveButton}
            onPress={(e) => {
              e.stopPropagation();
              removeSaved(item.id);
            }}
          >
            <Ionicons name="bookmark" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.priceRow}>
          <Text style={[styles.hostelPrice, { color: colors.primary }]}>{item.price}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={[styles.ratingText, { color: colors.textMuted }]}>
              {item.rating} ({item.reviews})
            </Text>
          </View>
        </View>

        {/* Bedspace Status */}
        <View style={styles.bedspaceStatusRow}>
          <View style={[styles.bedspaceStatusBadge, { 
            backgroundColor: item.bedspaceStatus === "available" ? "#10b98120" : 
                            item.bedspaceStatus === "limited" ? "#f59e0b20" : "#ef444420"
          }]}>
            <Ionicons 
              name={item.bedspaceStatus === "available" ? "checkmark-circle" : 
                    item.bedspaceStatus === "limited" ? "warning" : "close-circle"} 
              size={12} 
              color={item.bedspaceStatus === "available" ? "#10b981" : 
                     item.bedspaceStatus === "limited" ? "#f59e0b" : "#ef4444"} 
            />
            <Text style={[styles.bedspaceStatusText, { 
              color: item.bedspaceStatus === "available" ? "#10b981" : 
                     item.bedspaceStatus === "limited" ? "#f59e0b" : "#ef4444"
            }]}>
              {item.bedspaceStatus === "available" ? `${item.availableBeds} bedspaces available` : 
               item.bedspaceStatus === "limited" ? `Only ${item.availableBeds} left` : 
               "No bedspaces available"}
            </Text>
          </View>
        </View>

        <View style={styles.hostelDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textMuted }]}>
              {item.distance} from campus
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="bed-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textMuted }]}>
              {item.beds} total bedspaces
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.viewButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/Searchview")}
        >
          <Text style={styles.viewButtonText}>View Details</Text>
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
          <Text style={[styles.title, { color: colors.textDark }]}>Saved Hostels</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {savedItems.length} {savedItems.length === 1 ? "hostel" : "hostels"} saved
          </Text>
        </View>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      {savedItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark-outline" size={64} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textDark }]}>No Saved Hostels</Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Start saving hostels you're interested in to view them here later.
          </Text>
          <TouchableOpacity
            style={[styles.exploreButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/Search")}
          >
            <Text style={styles.exploreButtonText}>Explore Hostels</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={savedItems}
          keyExtractor={(item) => item.id}
          renderItem={renderHostelCard}
          contentContainerStyle={[
            styles.listContainer,
            { paddingBottom: 100 + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}

      <BottomNav />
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
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  filterButton: {
    padding: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  hostelCard: {
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  hostelImage: {
    width: "100%",
    height: 180,
    justifyContent: "center",
    alignItems: "center",
  },
  hostelInfo: {
    padding: 16,
  },
  hostelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  hostelTitleSection: {
    flex: 1,
  },
  hostelName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  savedDate: {
    fontSize: 12,
  },
  unsaveButton: {
    padding: 4,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  hostelPrice: {
    fontSize: 20,
    fontWeight: "700",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 14,
    marginLeft: 4,
  },
  hostelDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    marginLeft: 6,
  },
  viewButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  viewButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingBottom: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  exploreButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  exploreButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  bedspaceStatusRow: {
    marginBottom: 12,
  },
  bedspaceStatusBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  bedspaceStatusText: {
    fontSize: 11,
    fontWeight: "600",
  },
});

