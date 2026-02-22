/*
Overview:
- Tenant screen for searching hostels.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Provides search/filter UI and navigation to results; routed via Expo Router.
*/

// app/Search.jsx
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity,
  Modal, // Added for Filter Modal
  TouchableWithoutFeedback, // Added for Modal
  Keyboard, // Added for Modal
  ActivityIndicator, // Added for loading state
  Image, // Added for hostel images
  RefreshControl, // Added for pull-to-refresh
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";
import { getHostelBlocks, getNotificationCount } from "../../services/api";

// Options for the filter modal
const filterStatusOptions = [
  { label: "All", value: "all" },
  { label: "Available", value: "available", color: "#10b981" },
  { label: "Limited", value: "limited", color: "#f59e0b" },
  { label: "Full", value: "full", color: "#ef4444" },
];

const genderFilterOptions = [
  { label: "All", value: "all" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Mixed", value: "mixed" },
];

// Helper to calculate bedspace status and availability
function calculateBedspaceStatus(hostel) {
  const availableBeds = hostel.available_bedspaces || 0;
  const hasVacancy = hostel.has_vacancy || availableBeds > 0;
  
  if (!hasVacancy || availableBeds === 0) {
    return { bedspaceStatus: "full", availableBeds: 0 };
  } else if (availableBeds < 5) {
    return { bedspaceStatus: "limited", availableBeds: availableBeds };
  } else {
    return { bedspaceStatus: "available", availableBeds: availableBeds };
  }
}

function normalizeGenderType(value) {
  if (!value) return "unknown";
  const normalized = String(value).toLowerCase();
  if (normalized.includes("male") || normalized.includes("boys")) return "male";
  if (normalized.includes("female") || normalized.includes("girls")) return "female";
  if (normalized.includes("mixed") || normalized.includes("both") || normalized.includes("co")) return "mixed";
  return normalized;
}

function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export default function Search() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  // State for data fetching
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  // State for search and filter logic
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [minBeds, setMinBeds] = useState("");
  const [locationQuery, setLocationQuery] = useState("");

  const availableServices = ["WiFi", "Parking", "24/7 Security", "Laundry", "Study Room"];

  // Fetch hostels from backend
  useEffect(() => {
    fetchHostels();
    fetchNotificationCount();
  }, []);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchHostels();
    }, [])
  );

  const fetchHostels = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getHostelBlocks();
      
      // Map backend data to UI format
      const mappedHostels = response.data.map((block) => {
        const { bedspaceStatus, availableBeds } = calculateBedspaceStatus(block);
        
        return {
          id: block.id,
          name: block.name || "Unknown Hostel",
          price: block.min_price ? `K ${block.min_price}` : "N/A",
          numericPrice: toNumber(block.min_price ?? block.bedspace_price),
          beds: block.total_bedspaces || 0,
          availableBeds: availableBeds,
          location: block.location || "",
          rating: 0, // Not available from backend
          reviews: 0, // Not available from backend
          bedspaceStatus: bedspaceStatus,
          genderType: normalizeGenderType(block.gender_policy ?? block.gender_policy_label ?? block.gender_type ?? block.gender ?? block.hostel_type ?? block.occupancy_type),
          amenities: Array.isArray(block.amenities)
            ? block.amenities
            : Array.isArray(block.services)
              ? block.services
              : Array.isArray(block.facilities)
                ? block.facilities
                : [],
          image: Array.isArray(block.hostel_images) && block.hostel_images.length > 0 ? block.hostel_images[0] : null,
        };
      });
      
      setHostels(mappedHostels);
    } catch (err) {
      console.error("Error fetching hostels:", err);
      setError("Failed to load hostels. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchNotificationCount = async () => {
    try {
      const notifRes = await getNotificationCount().catch(() => ({ data: { unread_count: 0 } }));
      setNotificationCount(notifRes?.data?.unread_count || 0);
    } catch (e) {
      console.error("Failed to fetch notification count:", e);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHostels().finally(() => setRefreshing(false));
    fetchNotificationCount();
  };

  // Filter Logic
  const filteredHostels = useMemo(() => {
    let list = hostels.filter((hostel) =>
      hostel.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (availabilityFilter !== "all") {
      list = list.filter((hostel) => hostel.bedspaceStatus === availabilityFilter);
    }

    if (genderFilter !== "all") {
      list = list.filter((hostel) => hostel.genderType === genderFilter);
    }

    if (minPrice) {
      const min = parseFloat(minPrice);
      if (!Number.isNaN(min)) {
        list = list.filter((hostel) => {
          const price = typeof hostel.numericPrice === "number" ? hostel.numericPrice : toNumber((hostel.price || "").replace(/[^\d.]/g, ""));
          return price !== null && price >= min;
        });
      }
    }

    if (maxPrice) {
      const max = parseFloat(maxPrice);
      if (!Number.isNaN(max)) {
        list = list.filter((hostel) => {
          const price = typeof hostel.numericPrice === "number" ? hostel.numericPrice : toNumber((hostel.price || "").replace(/[^\d.]/g, ""));
          return price !== null && price <= max;
        });
      }
    }

    if (minBeds) {
      const min = parseInt(minBeds, 10);
      if (!Number.isNaN(min)) {
        list = list.filter((hostel) => typeof hostel.availableBeds === "number" && hostel.availableBeds >= min);
      }
    }

    if (selectedServices.length > 0) {
      list = list.filter((hostel) => {
        const amenities = Array.isArray(hostel.amenities) ? hostel.amenities : [];
        return selectedServices.every((service) => amenities.includes(service));
      });
    }

    if (locationQuery) {
      const q = locationQuery.toLowerCase();
      list = list.filter((hostel) => {
        const name = (hostel.name || "").toLowerCase();
        const location = (hostel.location || "").toLowerCase();
        return name.includes(q) || location.includes(q);
      });
    }

    // No sort logic implemented to strictly keep all information and not add complexity beyond requested filter/search logic
    return list;
  }, [hostels, searchQuery, availabilityFilter, genderFilter, minPrice, maxPrice, minBeds, selectedServices, locationQuery]);

  const toggleService = (service) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service]
    );
  };

  const getGenderLabel = (genderType) => {
    switch (genderType) {
      case "male":
        return "Male only";
      case "female":
        return "Female only";
      case "mixed":
        return "Co-boarding";
      default:
        return "Not specified";
    }
  };

  const renderModalContent = () => (
    <View style={[modalStyles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[modalStyles.heading, { color: colors.textDark }]}>Filter Hostels</Text>

      <Text style={[modalStyles.label, { color: colors.textMuted }]}>Availability</Text>
      <View style={modalStyles.row}>
        {filterStatusOptions.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              modalStyles.pill,
              availabilityFilter === opt.value && { backgroundColor: colors.primary + "22", borderColor: colors.primary },
            ]}
            onPress={() => setAvailabilityFilter(opt.value)}
          >
            <Text style={{ color: availabilityFilter === opt.value ? colors.primary : colors.textMuted, textTransform: "capitalize" }}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[modalStyles.label, { color: colors.textMuted, marginTop: 12 }]}>Gender Type</Text>
      <View style={modalStyles.row}>
        {genderFilterOptions.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              modalStyles.pill,
              genderFilter === opt.value && { backgroundColor: colors.primary + "22", borderColor: colors.primary },
            ]}
            onPress={() => setGenderFilter(opt.value)}
          >
            <Text style={{ color: genderFilter === opt.value ? colors.primary : colors.textMuted, textTransform: "capitalize" }}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[modalStyles.label, { color: colors.textMuted, marginTop: 12 }]}>Price Range (K)</Text>
      <View style={modalStyles.priceInputsRow}>
        <TextInput
          value={minPrice}
          onChangeText={setMinPrice}
          keyboardType="number-pad"
          placeholder="Min"
          placeholderTextColor={colors.textMuted}
          style={[modalStyles.input, modalStyles.halfInput, { borderColor: colors.border, color: colors.textDark }]}
        />
        <TextInput
          value={maxPrice}
          onChangeText={setMaxPrice}
          keyboardType="number-pad"
          placeholder="Max"
          placeholderTextColor={colors.textMuted}
          style={[modalStyles.input, modalStyles.halfInput, { borderColor: colors.border, color: colors.textDark }]}
        />
      </View>

      <Text style={[modalStyles.label, { color: colors.textMuted, marginTop: 12 }]}>Services</Text>
      <View style={modalStyles.servicesWrap}>
        {availableServices.map((service) => {
          const selected = selectedServices.includes(service);
          return (
            <TouchableOpacity
              key={service}
              onPress={() => toggleService(service)}
              style={[modalStyles.serviceItem, selected && { borderColor: colors.primary, backgroundColor: colors.primary + "12" }]}
            >
              <Text style={{ color: selected ? colors.primary : colors.textMuted }}>{service}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[modalStyles.label, { color: colors.textMuted, marginTop: 12 }]}>Min available beds</Text>
      <TextInput
        value={minBeds}
        onChangeText={setMinBeds}
        keyboardType="number-pad"
        placeholder="e.g. 1"
        placeholderTextColor={colors.textMuted}
        style={[modalStyles.input, { borderColor: colors.border, color: colors.textDark }]}
      />

      <Text style={[modalStyles.label, { color: colors.textMuted, marginTop: 12 }]}>Location / Name</Text>
      <TextInput
        value={locationQuery}
        onChangeText={setLocationQuery}
        placeholder="e.g. Lusaka, Zangalume"
        placeholderTextColor={colors.textMuted}
        style={[modalStyles.input, { borderColor: colors.border, color: colors.textDark }]}
      />

      <View style={modalStyles.actions}>
        <TouchableOpacity
          style={[modalStyles.btnPrimary, { backgroundColor: colors.primary }]}
          onPress={() => setFilterVisible(false)}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>
            Apply Filters ({filteredHostels.length} results)
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header - MODIFIED */}
      <View style={styles.header}>
        {/* Replaced menu button with "Search" text */}
        <Text style={[styles.headerText, { color: colors.textDark }]}>Search</Text>
        {/* Notification icon styled like Home screen */}
        <TouchableOpacity 
          style={[styles.notificationButton, { backgroundColor: colors.card }]}
          onPress={() => router.push("/(tenant)/Notifications")}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.primary} />
          {notificationCount > 0 && (
            <View style={[styles.redDot, { borderColor: colors.background }]}>
              <Text style={styles.notifCountText}>{notificationCount > 9 ? '9+' : notificationCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Bar - MODIFIED to include search state */}
      <View style={[styles.searchContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
        <TextInput 
          style={[styles.search, { color: colors.textDark }]} 
          placeholder="Search..." 
          placeholderTextColor={colors.placeholder}
          value={searchQuery} // Connected to state
          onChangeText={setSearchQuery} // Connected to state
        />
        <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setFilterVisible(true)} // Opens the modal
        >
          <Ionicons name="options-outline" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Loading State */}
      {loading && (
        <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textMuted, marginTop: 12 }]}>Loading hostels...</Text>
        </View>
      )}

      {/* Error State */}
      {error && !loading && (
        <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.primary} />
          <Text style={[styles.errorText, { color: colors.textDark, marginTop: 12 }]}>{error}</Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: colors.primary, marginTop: 16 }]}
            onPress={fetchHostels}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Hostel Cards */}
      {!loading && !error && (
        <FlatList
          data={filteredHostels} // Updated to use filtered data
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[ // Wrapped card in TouchableOpacity for navigation
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border }
              ]}
              onPress={() => router.push({ pathname: "/(tenant)/Searchview", params: { id: item.id, min_price: item.price || '', available_bedspaces: item.availableBeds || 0 } })}
            >
              {/* Image Placeholder */}
              <View style={[styles.imagePlaceholder, { backgroundColor: colors.inputBackground }]}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.hostelImage} resizeMode="cover" />
                ) : (
                  <Ionicons name="images-outline" size={24} color={colors.textMuted} />
                )}
              </View>
              
              {/* Price and Availability */}
              <View style={styles.priceRow}>
                <Text style={[styles.price, { color: colors.textDark }]}>{item.price}</Text>
                <View style={[styles.availabilityPill, { 
                  backgroundColor: item.bedspaceStatus === "available" ? "#10b98120" : 
                                  item.bedspaceStatus === "limited" ? "#f59e0b20" : "#ef444420"
                }]}>
                  <Text style={[styles.availabilityText, { 
                    color: item.bedspaceStatus === "available" ? "#10b981" : 
                           item.bedspaceStatus === "limited" ? "#f59e0b" : "#ef4444"
                  }]}>
                    {item.bedspaceStatus === "available" ? `${item.availableBeds} available` : 
                     item.bedspaceStatus === "limited" ? `${item.availableBeds} left` : 
                     "Full"}
                  </Text>
                </View>
              </View>
              
              {/* Hostel Name */}
              <Text style={[styles.name, { color: colors.textDark }]} numberOfLines={1}>{item.name}</Text>
              
              {/* Bedspaces */}
              <Text style={[styles.beds, { color: colors.textMuted }]}>{item.beds} total bedspaces</Text>

              <View style={styles.genderRow}>
                <Ionicons name="people-outline" size={12} color={colors.textMuted} />
                <Text style={[styles.genderText, { color: colors.textMuted }]}>{getGenderLabel(item.genderType)}</Text>
              </View>
              
              {/* Rating and View Button Row */}
              <View style={styles.bottomRow}>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={12} color="#FFD700" />
                  <Text style={[styles.rating, { color: colors.textMuted }]}>{item.rating} ({item.reviews})</Text>
                </View>
                <View style={styles.viewButton}>
                  <Text style={[styles.viewText, { color: colors.viewText }]}>View</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={() => (
              <View style={styles.emptyListContainer}>
                  <Ionicons name="alert-circle-outline" size={48} color={colors.textMuted} />
                  <Text style={[styles.emptyListText, { color: colors.textDark }]}>No hostels match your criteria.</Text>
                  <Text style={[styles.emptyListSubText, { color: colors.textMuted }]}>Try adjusting your filters or search query.</Text>
              </View>
          )}
        />
      )}

      {/* Filter Modal */}
      <Modal
        visible={filterVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setFilterVisible(false);
        }}
      >
        <TouchableWithoutFeedback
          onPress={() => {
            Keyboard.dismiss();
            setFilterVisible(false);
          }}
        >
          <View style={modalStyles.backdrop}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              {renderModalContent()}
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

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
    paddingVertical: 12,
  },
  headerText: { // Added style for the "Search" text
    fontSize: 26,
    fontWeight: "800",
  },
  headerButton: {
    padding: 8,
  },
  // Added to match Home screen notification design
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    position: "relative",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  search: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterButton: {
    padding: 4,
  },
  card: {
    width: '47%',
    borderWidth: 1,
    borderRadius: 20,
    margin: 6,
    padding: 12,
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  imagePlaceholder: {
    height: 100,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    overflow: 'hidden',
  },
  hostelImage: {
    width: '100%',
    height: '100%',
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  price: { 
    fontWeight: "bold", 
    fontSize: 18,
  },
  availabilityPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  availabilityText: {
    fontSize: 10,
    fontWeight: "500",
  },
  name: { 
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  beds: { 
    fontSize: 12, 
    marginBottom: 8,
  },
  genderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 4,
  },
  genderText: {
    fontSize: 12,
    fontWeight: "500",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rating: {
    fontSize: 12,
    marginLeft: 2,
  },
  viewButton: { 
    borderRadius: 20, 
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#e5e7eb20",
  },
  viewText: { 
    fontSize: 12,
    fontWeight: "500",
  },
  // Red dot indicator styled like Home screen
  redDot: { 
    position: "absolute",
    top: 10,
    right: 12,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#ef4444",
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notifCountText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 12,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyListContainer: { // Added for when filters yield no results
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 20,
  },
  emptyListText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  emptyListSubText: {
    fontSize: 12,
    marginTop: 4,
  }
});

const modalStyles = StyleSheet.create({ // Added for Modal structure
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  heading: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  row: { 
    flexDirection: "row", 
    gap: 8, 
    marginBottom: 8, 
    flexWrap: "wrap" 
  },
  priceInputsRow: {
    flexDirection: "row",
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  halfInput: {
    flex: 1,
  },
  pill: { 
    paddingVertical: 6, 
    paddingHorizontal: 10, 
    borderRadius: 16, 
    borderWidth: 1,
    borderColor: "transparent",
    marginRight: 6,
  },
  servicesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  serviceItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    marginRight: 8,
    marginBottom: 8,
  },
  actions: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginTop: 12, 
  },
  btnPrimary: { 
    flex: 1, 
    padding: 12, 
    borderRadius: 8, 
    alignItems: "center",
  },
});