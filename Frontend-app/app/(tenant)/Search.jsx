import React from "react";
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";

const hostels = [
  { id: "1", name: "Zangalume BH", price: "K 1,200", beds: 6, availableBeds: 0, rating: 4.5, reviews: 36, bedspaceStatus: "full" },
  { id: "2", name: "Kalingalinga BH", price: "K 1,000", beds: 6, availableBeds: 2, rating: 3.2, reviews: 15, bedspaceStatus: "limited" },
  { id: "3", name: "Kalundu Bh", price: "K 1,900", beds: 2, availableBeds: 2, rating: 5.0, reviews: 54, bedspaceStatus: "available" },
  { id: "4", name: "Kamloops Bh", price: "K 1,100", beds: 9, availableBeds: 5, rating: 3.9, reviews: 20, bedspaceStatus: "available" },
];

export default function Search() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="menu" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
        <TextInput 
          style={[styles.search, { color: colors.textDark }]} 
          placeholder="Search..." 
          placeholderTextColor={colors.placeholder}
        />
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Hostel Cards */}
      <FlatList
        data={hostels}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        renderItem={({ item }) => (
          <View style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}>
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
            <Text style={[styles.name, { color: colors.textDark }]}>{item.name}</Text>
            
            {/* Bedspaces */}
            <Text style={[styles.beds, { color: colors.textMuted }]}>{item.beds} total bedspaces</Text>
            
            {/* Rating and View Button Row */}
            <View style={styles.bottomRow}>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text style={[styles.rating, { color: colors.textMuted }]}>{item.rating} ({item.reviews})</Text>
              </View>
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => router.push("/Searchview")}
              >
                <Text style={[styles.viewText, { color: colors.viewText }]}>View</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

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
  headerButton: {
    padding: 8,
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
    borderRadius: 8,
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
    borderRadius: 6, 
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  viewText: { 
    fontSize: 12,
    fontWeight: "500",
  },
});
