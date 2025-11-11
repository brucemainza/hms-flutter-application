// app/Home.jsx
import React from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../contexts/ThemeContext";
import BottomNav from "../components/BottomNav";

const featuredHostels = [
  { id: "1", name: "Zangalume BH", price: "K 1,200", beds: 6, rating: 4.5, reviews: 36, distance: "15 mins" },
  { id: "2", name: "Kalundu Bh", price: "K 1,900", beds: 2, rating: 5.0, reviews: 54, distance: "10 mins" },
  { id: "3", name: "Kamloops Bh", price: "K 1,100", beds: 9, rating: 3.9, reviews: 20, distance: "20 mins" },
];

const recentActivity = [
  { id: "1", type: "application", message: "Application submitted for Zangalume BH", time: "2 hours ago", status: "pending" },
  { id: "2", type: "saved", message: "Saved Kalingalinga BH to favorites", time: "1 day ago", status: "success" },
  { id: "3", type: "viewed", message: "Viewed Kamloops Bh details", time: "2 days ago", status: "info" },
];

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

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
          <Text style={[styles.hostelName, { color: colors.textDark }]}>{item.name}</Text>
          <Text style={[styles.hostelPrice, { color: colors.primary }]}>{item.price}</Text>
        </View>
        
        <View style={styles.hostelDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textMuted }]}>{item.distance} from campus</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="bed-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textMuted }]}>{item.beds} bedspaces</Text>
          </View>
        </View>
        
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color="#FFD700" />
          <Text style={[styles.ratingText, { color: colors.textMuted }]}>
            {item.rating} ({item.reviews} reviews)
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderActivityItem = ({ item }) => {
    const getIcon = () => {
      switch (item.type) {
        case "application":
          return "document-text-outline";
        case "saved":
          return "bookmark-outline";
        case "viewed":
          return "eye-outline";
        default:
          return "information-circle-outline";
      }
    };

    const getStatusColor = () => {
      switch (item.status) {
        case "pending":
          return "#f59e0b";
        case "success":
          return "#10b981";
        case "info":
          return colors.primary;
        default:
          return colors.textMuted;
      }
    };

    return (
      <View style={[styles.activityItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.activityIcon, { backgroundColor: colors.inputBackground }]}>
          <Ionicons name={getIcon()} size={20} color={getStatusColor()} />
        </View>
        <View style={styles.activityContent}>
          <Text style={[styles.activityMessage, { color: colors.textDark }]}>{item.message}</Text>
          <Text style={[styles.activityTime, { color: colors.textMuted }]}>{item.time}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>Welcome back!</Text>
          <Text style={[styles.userName, { color: colors.textDark }]}>John Doe</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
          <View style={[styles.notificationBadge, { backgroundColor: colors.primary }]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: colors.primary + "20" }]}>
              <Ionicons name="document-text-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.statNumber, { color: colors.textDark }]}>3</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Applications</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: "#10b98120" }]}>
              <Ionicons name="checkmark-circle-outline" size={24} color="#10b981" />
            </View>
            <Text style={[styles.statNumber, { color: colors.textDark }]}>1</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Approved</Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: "#f59e0b20" }]}>
              <Ionicons name="time-outline" size={24} color="#f59e0b" />
            </View>
            <Text style={[styles.statNumber, { color: colors.textDark }]}>2</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Pending</Text>
          </View>
        </View>

        {/* Featured Hostels */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Featured Hostels</Text>
            <TouchableOpacity onPress={() => router.push("/Search")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={featuredHostels}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={renderHostelCard}
            contentContainerStyle={styles.hostelList}
          />
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Recent Activity</Text>
          </View>
          
          <View style={styles.activityList}>
            {recentActivity.map((item) => (
              <View key={item.id}>
                {renderActivityItem({ item })}
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark, marginBottom: 12 }]}>Quick Actions</Text>
          
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/Search")}
            >
              <Ionicons name="search" size={24} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.textDark }]}>Search Hostels</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/saved")}
            >
              <Ionicons name="bookmark" size={24} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.textDark }]}>Saved Hostels</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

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
  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  userName: {
    fontSize: 22,
    fontWeight: "700",
  },
  notificationButton: {
    position: "relative",
    padding: 8,
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  scrollView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginHorizontal: 4,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
  },
  hostelList: {
    paddingHorizontal: 16,
  },
  hostelCard: {
    width: 280,
    borderWidth: 1,
    borderRadius: 12,
    marginRight: 12,
    overflow: "hidden",
  },
  hostelImage: {
    width: "100%",
    height: 140,
    justifyContent: "center",
    alignItems: "center",
  },
  hostelInfo: {
    padding: 12,
  },
  hostelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  hostelName: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  hostelPrice: {
    fontSize: 16,
    fontWeight: "700",
  },
  hostelDetails: {
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  detailText: {
    fontSize: 12,
    marginLeft: 6,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  activityList: {
    paddingHorizontal: 16,
  },
  activityItem: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityMessage: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
  },
  quickActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
  },
});

