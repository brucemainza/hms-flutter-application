// app/Search.jsx
import React, { useState, useMemo } from "react";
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
  ScrollView // Added for Modal
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";

// Hostel Data
const hostels = [
  { id: "1", name: "Zangalume BH", price: "K 1,200", beds: 6, availableBeds: 0, rating: 4.5, reviews: 36, bedspaceStatus: "full" },
  { id: "2", name: "Kalingalinga BH", price: "K 1,000", beds: 6, availableBeds: 2, rating: 3.2, reviews: 15, bedspaceStatus: "limited" },
  { id: "3", name: "Kalundu Bh", price: "K 1,900", beds: 2, availableBeds: 2, rating: 5.0, reviews: 54, bedspaceStatus: "available" },
  { id: "4", name: "Kamloops Bh", price: "K 1,100", beds: 9, availableBeds: 5, rating: 3.9, reviews: 20, bedspaceStatus: "available" },
];

// Options for the filter modal
const filterStatusOptions = [
  { label: "All", value: "all" },
  { label: "Available", value: "available", color: "#10b981" },
  { label: "Limited", value: "limited", color: "#f59e0b" },
  { label: "Full", value: "full", color: "#ef4444" },
];

export default function Search() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  // State for search and filter logic (as requested to be similar to Saved.jsx)
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  // Filter Logic
  const filteredHostels = useMemo(() => {
    let list = hostels.filter((hostel) =>
      hostel.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (availabilityFilter !== "all") {
      list = list.filter((hostel) => hostel.bedspaceStatus === availabilityFilter);
    }

    // No sort logic implemented to strictly keep all information and not add complexity beyond requested filter/search logic
    return list;
  }, [searchQuery, availabilityFilter]);


  // Helper to get status colors (copied from modernized screens)
  const getStatusColors = (status) => {
    switch (status) {
      case "available":
        return { color: "#10b981", background: "#10b98120", text: "Available" };
      case "limited":
        return { color: "#f59e0b", background: "#f59e0b20", text: "Limited" };
      case "full":
        return { color: "#ef4444", background: "#ef444420", text: "Full" };
      default:
        return { color: colors.textMuted, background: colors.inputBackground, text: "Unknown" };
    }
  };


  const renderModalContent = () => (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={[modalStyles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <ScrollView contentContainerStyle={modalStyles.scrollContent}>
          <Text style={[modalStyles.heading, { color: colors.textDark }]}>Filter Hostels</Text>
          
          {/* Availability Filter */}
          <Text style={[modalStyles.label, { color: colors.textDark, marginTop: 12 }]}>Availability Status</Text>
          <View style={modalStyles.row}>
            {filterStatusOptions.map((opt) => {
              const status = getStatusColors(opt.value);
              const isActive = availabilityFilter === opt.value;
              const bgColor = isActive ? status.background : colors.inputBackground;
              const textColor = isActive ? status.color : colors.textDark;

              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    modalStyles.pill,
                    { 
                        backgroundColor: bgColor, 
                        borderColor: isActive ? status.color : colors.border,
                        borderWidth: 1, // Added border to pill style
                    },
                  ]}
                  onPress={() => setAvailabilityFilter(opt.value)}
                >
                  <Text style={[modalStyles.pillText, { color: textColor, textTransform: "capitalize" }]}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Apply Button */}
          <View style={modalStyles.actions}>
            <TouchableOpacity 
                style={[modalStyles.btnPrimary, { backgroundColor: colors.primary }]} 
                onPress={() => setFilterVisible(false)}
            >
              <Text style={modalStyles.btnTextPrimary}>
                Apply Filters ({filteredHostels.length} results)
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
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
          onPress={() => console.log("Notifications pressed")}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
          <View style={[styles.redDot, { borderColor: colors.background }]} />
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

      {/* Hostel Cards */}
      <FlatList
        data={filteredHostels} // Updated to use filtered data
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[ // Wrapped card in TouchableOpacity for navigation
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border }
            ]}
            onPress={() => router.push("/Searchview")} // Kept original nav target
          >
            {/* Image Placeholder */}
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="images-outline" size={24} color={colors.textMuted} />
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

      {/* Filter Modal */}
      <Modal
        visible={filterVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterVisible(false)}
      >
        <TouchableOpacity
          style={modalStyles.backdrop}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setFilterVisible(false);
          }}
        >
          {/* Prevent touches inside the sheet from closing the modal */}
          <TouchableWithoutFeedback>{renderModalContent()}</TouchableWithoutFeedback>
        </TouchableOpacity>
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
    flex: 1,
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
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ef4444",
    borderWidth: 1,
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
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    borderWidth: 1,
    maxHeight: '80%',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  row: { 
    flexDirection: "row", 
    gap: 8, 
    marginBottom: 8, 
    flexWrap: "wrap" 
  },
  pill: { 
    paddingVertical: 8, 
    paddingHorizontal: 16, 
    borderRadius: 20, 
    // border is added inline
  },
  pillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actions: { 
    flexDirection: "row", 
    justifyContent: "center", 
    marginTop: 24, 
  },
  btnPrimary: { 
    flex: 1, 
    padding: 16, 
    borderRadius: 8, 
    alignItems: "center",
  },
  btnTextPrimary: {
    color: "#fff",
    fontSize: 16,
    fontWeight: '700',
  },
});