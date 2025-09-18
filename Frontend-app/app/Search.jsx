import React from "react";
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "../constants/colors";
import BottomNav from "../components/BottomNav";

const hostels = [
  { id: "1", name: "Zangalume BH", price: "K 1,200", beds: 6, rating: 4.5, reviews: 36 },
  { id: "2", name: "Kalingalinga BH", price: "K 1,000", beds: 0, rating: 3.2, reviews: 15 },
  { id: "3", name: "Kalundu Bh", price: "K 900", beds: 2, rating: 5.0, reviews: 54 },
  { id: "4", name: "Kamloops Bh", price: "K 1,100", beds: 9, rating: 3.9, reviews: 20 },
];

export default function Search() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="menu" size={24} color={Colors.textDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={24} color={Colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput style={styles.search} placeholder="Search..." />
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Hostel Cards */}
      <FlatList
        data={hostels}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Image Placeholder */}
            <View style={styles.imagePlaceholder}>
              <Ionicons name="images-outline" size={24} color={Colors.textMuted} />
            </View>
            
            {/* Price and Availability */}
            <View style={styles.priceRow}>
              <Text style={styles.price}>{item.price}</Text>
              <View style={styles.availabilityPill}>
                <Text style={styles.availabilityText}>Available</Text>
              </View>
            </View>
            
            {/* Hostel Name */}
            <Text style={styles.name}>{item.name}</Text>
            
            {/* Bedspaces */}
            <Text style={styles.beds}>{item.beds} bedspaces available</Text>
            
            {/* Rating and View Button Row */}
            <View style={styles.bottomRow}>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text style={styles.rating}>{item.rating} ({item.reviews})</Text>
              </View>
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => router.push("/Searchview")}
              >
                <Text style={styles.viewText}>View</Text>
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
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.background,
  },
  headerButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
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
    color: Colors.textDark,
  },
  filterButton: {
    padding: 4,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    margin: 6,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imagePlaceholder: {
    height: 100,
    backgroundColor: "#F3F4F6",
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
    color: Colors.textDark,
  },
  availabilityPill: {
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  availabilityText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "500",
  },
  name: { 
    fontSize: 14,
    fontWeight: "500",
    color: Colors.textDark,
    marginBottom: 4,
  },
  beds: { 
    fontSize: 12, 
    color: Colors.textMuted, 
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
    color: Colors.textMuted,
    marginLeft: 2,
  },
  viewButton: { 
    backgroundColor: Colors.primary, 
    borderRadius: 6, 
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  viewText: { 
    color: "#fff", 
    fontSize: 12,
    fontWeight: "500",
  },
});
