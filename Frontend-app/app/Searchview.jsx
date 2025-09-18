import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "../constants/colors";

const { width } = Dimensions.get('window');

export default function SearchView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const images = [1, 2, 3, 4]; // 4 images as shown in pagination dots

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header with Close Button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={24} color={Colors.textDark} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        <View style={styles.imageContainer}>
          <TouchableOpacity style={[styles.navArrow, styles.leftArrow]} onPress={prevImage}>
            <Ionicons name="chevron-back" size={24} color={Colors.textDark} />
          </TouchableOpacity>
          
          <View style={styles.imagePlaceholder}>
            <Ionicons name="images-outline" size={48} color={Colors.textMuted} />
          </View>
          
          <TouchableOpacity style={[styles.navArrow, styles.rightArrow]} onPress={nextImage}>
            <Ionicons name="chevron-forward" size={24} color={Colors.textDark} />
          </TouchableOpacity>
        </View>

        {/* Pagination Dots */}
        <View style={styles.pagination}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentImageIndex ? styles.activeDot : styles.inactiveDot
              ]}
            />
          ))}
        </View>

        {/* Hostel Details */}
        <View style={styles.detailsContainer}>
          {/* Name and Price Row */}
          <View style={styles.namePriceRow}>
            <View style={styles.nameSection}>
              <Text style={styles.name}>Kalingalinga Bh</Text>
              <View style={styles.ratingRow}>
                <View style={styles.stars}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Ionicons
                      key={star}
                      name={star <= 4 ? "star" : "star-outline"}
                      size={16}
                      color="#FFD700"
                    />
                  ))}
                </View>
                <Text style={styles.ratingText}>
                  4.0 <Text style={styles.reviewsLink}>(20 reviews)</Text>
                </Text>
              </View>
            </View>
            <Text style={styles.price}>K1,000</Text>
          </View>

          {/* Location */}
          <View style={styles.locationRow}>
            <View style={styles.locationInfo}>
              <Ionicons name="location-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.locationText}>20 mins from campus</Text>
            </View>
            <TouchableOpacity>
              <Text style={styles.mapLink}>View Map</Text>
            </TouchableOpacity>
          </View>

          {/* Feature Tags */}
          <View style={styles.tagsContainer}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Wifi</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Solar</Text>
            </View>
          </View>

          {/* Bedspaces */}
          <View style={styles.bedspacesRow}>
            <Ionicons name="bed-outline" size={16} color={Colors.textMuted} />
            <Text style={styles.bedspacesText}>6 bedspaces available</Text>
          </View>

          {/* Amenities List */}
          <View style={styles.amenitiesContainer}>
            <Text style={styles.amenitiesTitle}>Key Features:</Text>
            <View style={styles.amenitiesList}>
              <Text style={styles.amenityItem}>• 24 hr Water Supply</Text>
              <Text style={styles.amenityItem}>• Hired Weekday Cleaner</Text>
              <Text style={styles.amenityItem}>• 4 people per room</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={[styles.actionButtons, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity 
          style={styles.applyButton}
          onPress={() => router.push("/Applicationtype")}
        >
          <Text style={styles.applyButtonText}>Apply</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton}>
          <Ionicons name="bookmark-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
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
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: Colors.background,
  },
  closeButton: {
    padding: 1,
    bottom:30,
    
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 250,
    backgroundColor: "#F3F4F6",
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    position: "relative",
  },
  navArrow: {
    position: "absolute",
    padding: 8,
    zIndex: 1,
  },
  leftArrow: {
    left: 8,
  },
  rightArrow: {
    right: 8,
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: Colors.textDark,
  },
  inactiveDot: {
    backgroundColor: Colors.border,
  },
  detailsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Space for action buttons
  },
  namePriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  nameSection: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.textDark,
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stars: {
    flexDirection: "row",
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    color: Colors.textDark,
  },
  reviewsLink: {
    color: Colors.primary,
    textDecorationLine: "underline",
  },
  price: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.textDark,
  },
  locationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationText: {
    fontSize: 14,
    color: Colors.textMuted,
    marginLeft: 4,
  },
  mapLink: {
    fontSize: 14,
    color: Colors.primary,
    textDecorationLine: "underline",
  },
  tagsContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  tag: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  tagText: {
    fontSize: 12,
    color: Colors.textDark,
    fontWeight: "500",
  },
  bedspacesRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  bedspacesText: {
    fontSize: 14,
    color: Colors.textMuted,
    marginLeft: 4,
  },
  amenitiesContainer: {
    marginBottom: 20,
  },
  amenitiesTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textDark,
    marginBottom: 8,
  },
  amenitiesList: {
    paddingLeft: 8,
  },
  amenityItem: {
    fontSize: 14,
    color: Colors.textDark,
    marginBottom: 4,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  applyButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginRight: 12,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  saveButton: {
    backgroundColor: Colors.primary,
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});
