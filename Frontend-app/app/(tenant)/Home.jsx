// app/Home.jsx
import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  ImageBackground,
  Dimensions,
  Image,
  Platform,
  Alert
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";
import { getProfile, getHostelBlocks } from "../lib/api";

const { width } = Dimensions.get("window");

// Hostel Services (All 6 items)
const hostelServices = [
  { id: "1", name: "Swimming Pool", icon: "water-outline", price: "K 50/day", available: true, color: "#38bdf8" },
  { id: "2", name: "Gym Access", icon: "fitness-outline", price: "K 80/month", available: true, color: "#f472b6" },
  { id: "3", name: "Laundry Service", icon: "shirt-outline", price: "K 30/load", available: true, color: "#818cf8" },
  { id: "4", name: "Study Room", icon: "library-outline", price: "Free", available: true, color: "#fbbf24" },
  { id: "5", name: "Parking", icon: "car-outline", price: "K 100/month", available: true, color: "#a3a3a3" },
  { id: "6", name: "Event Hall", icon: "calendar-outline", price: "K 500/day", available: true, color: "#a78bfa" },
];

// Maintenance categories (All 6 items)
const maintenanceCategories = [
  { id: "1", name: "Plumbing", icon: "water-outline", examples: "Leaking taps, clogged drains", color: "#0ea5e9" },
  { id: "2", name: "Electrical", icon: "flash-outline", examples: "Power outage, faulty switches", color: "#eab308" },
  { id: "3", name: "Furniture", icon: "bed-outline", examples: "Broken bed, damaged desk", color: "#f43f5e" },
  { id: "4", name: "HVAC", icon: "snow-outline", examples: "AC not working, heating issues", color: "#3b82f6" },
  { id: "5", name: "General", icon: "construct-outline", examples: "Door locks, windows", color: "#64748b" },
  { id: "6", name: "Cleaning", icon: "sparkles-outline", examples: "Room cleaning, pest control", color: "#8b5cf6" },
];

// Quick Actions (All 6 items)
const hostelQuickActions = [
  { id: "1", name: "Report Issue", icon: "alert-circle-outline", screen: "MaintenanceReport", color: "#ef4444" },
  { id: "2", name: "Book Service", icon: "calendar-outline", screen: "Services", color: "#8b5cf6" },
  { id: "3", name: "Change Room", icon: "swap-horizontal-outline", screen: "RoomChange", color: "#f97316" },
  { id: "4", name: "Visitor Pass", icon: "people-outline", screen: "VisitorPass", color: "#10b981" },
  { id: "5", name: "Extend Lease", icon: "time-outline", screen: "LeaseExtension", color: "#06b6d4" },
  { id: "6", name: "Contact Mgr", icon: "call-outline", screen: "ContactManager", color: "#f59e0b" },
];

// Recent Alerts (Restored)
const recentAlerts = [
  { id: "1", type: "maintenance", message: "Scheduled water maintenance tomorrow 9AM-12PM", time: "2 hours ago", priority: "medium" },
  { id: "2", type: "service", message: "Gym will be closed for renovation next week", time: "1 day ago", priority: "low" },
  { id: "3", type: "payment", message: "Next rent payment due in 5 days", time: "2 days ago", priority: "high" },
  { id: "4", type: "event", message: "Hostel BBQ party this Saturday at 4PM", time: "3 days ago", priority: "low" },
];

// Recent Activity (Restored)
const recentActivity = [
  { id: "1", type: "payment", message: "Rent payment of K 1,200 completed", time: "1 week ago", status: "success" },
  { id: "2", type: "maintenance", message: "Reported leaking faucet in bathroom", time: "3 days ago", status: "pending" },
  { id: "3", type: "service", message: "Booked swimming pool for Saturday", time: "5 days ago", status: "confirmed" },
  { id: "4", type: "complaint", message: "Noise complaint submitted", time: "1 week ago", status: "resolved" },
];

// Featured hostels (All 3 items)
const featuredHostels = [
  { id: "1", name: "Kalundu BH", price: "K 1,900", rating: 5.0, distance: "10 mins", amenities: ["WiFi", "Gym", "Pool"] },
  { id: "2", name: "Kamloops BH", price: "K 1,100", rating: 3.9, distance: "20 mins", amenities: ["WiFi", "Parking"] },
  { id: "3", name: "Kalingalinga BH", price: "K 900", rating: 4.2, distance: "25 mins", amenities: ["WiFi", "Study Room"] },
];

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  // State management
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Data state
  const [profileData, setProfileData] = useState(null);
  const [hostelData, setHostelData] = useState(null);
  const [currentHostel, setCurrentHostel] = useState(null);
  
  // Fetch data on mount and when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      fetchHomeData();
    }, [])
  );

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch profile data
      const profileRes = await getProfile();
      console.log("Profile data:", profileRes.data);
      setProfileData(profileRes.data);

      // Fetch hostel blocks/data
      const hostelRes = await getHostelBlocks({ limit: 10 });
      console.log("Hostel data:", hostelRes.data);
      setHostelData(hostelRes.data);

      // Set current hostel (if user is assigned to one)
      // This would typically come from the user's profile or application
      if (profileRes.data?.hostel) {
        setCurrentHostel(profileRes.data.hostel);
      } else if (hostelRes.data?.results?.length > 0) {
        setCurrentHostel(hostelRes.data.results[0]);
      }
    } catch (err) {
      console.error("Error fetching home data:", err);
      setError(err.message || "Failed to load data");
      Alert.alert("Error", "Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  // --- Render Helpers ---

  const renderServiceCard = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[styles.serviceCard, { backgroundColor: colors.card }]}
      onPress={() => router.push(`/Services/${item.id}`)}
    >
      <View style={[styles.serviceIconContainer, { backgroundColor: item.color + "15" }]}>
        <Ionicons name={item.icon} size={28} color={item.color} />
      </View>
      <View style={styles.serviceMeta}>
        <Text style={[styles.serviceName, { color: colors.textDark }]}>{item.name}</Text>
        <Text style={[styles.servicePrice, { color: colors.primary }]}>{item.price}</Text>
      </View>
      <View style={[styles.statusDot, { backgroundColor: item.available ? "#10b981" : "#ef4444" }]} />
    </TouchableOpacity>
  );

  const renderMaintenanceCategory = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.maintenanceCard, { backgroundColor: colors.card }]}
      onPress={() => router.push({ pathname: "/MaintenanceReport", params: { category: item.name } })}
    >
       <LinearGradient
        colors={[item.color + "15", item.color + "05"]}
        style={styles.maintenanceGradient}
      >
        <View style={styles.maintenanceHeader}>
          <Ionicons name={item.icon} size={32} color={item.color} />
          <Ionicons name="add-circle" size={24} color={item.color} style={{ opacity: 0.5 }} />
        </View>
        <View style={styles.maintenanceTextContainer}>
          <Text style={[styles.maintenanceName, { color: colors.textDark }]}>{item.name}</Text>
          <Text style={[styles.maintenanceExamples, { color: colors.textMuted }]} numberOfLines={1}>
            {item.examples}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderQuickAction = ({ item }) => (
    <TouchableOpacity
      style={styles.quickActionItem}
      onPress={() => router.push(`/${item.screen}`)}
    >
      <View style={[styles.quickActionIconCircle, { backgroundColor: item.color + "15" }]}>
        <Ionicons name={item.icon} size={24} color={item.color} />
      </View>
      <Text style={[styles.quickActionText, { color: colors.textDark }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderAlertItem = (item) => {
    const getPriorityColor = () => {
      switch (item.priority) {
        case "high": return "#ef4444";
        case "medium": return "#f59e0b";
        default: return "#3b82f6";
      }
    };
    return (
      <View key={item.id} style={[styles.alertCard, { backgroundColor: colors.card }]}>
        <View style={[styles.alertBar, { backgroundColor: getPriorityColor() }]} />
        <View style={styles.alertContent}>
          <Text style={[styles.alertMessage, { color: colors.textDark }]}>{item.message}</Text>
          <Text style={[styles.alertTime, { color: colors.textMuted }]}>{item.time}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
      </View>
    );
  };

  const renderActivityItem = (item, index, total) => {
    const getStatusColor = () => {
      if (item.status === 'success' || item.status === 'confirmed' || item.status === 'resolved') return '#10b981';
      return '#f59e0b';
    };

    return (
      <View key={item.id} style={styles.activityRow}>
        <View style={styles.timelineContainer}>
          <View style={[styles.timelineDot, { backgroundColor: getStatusColor() }]} />
          {index < total - 1 && <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />}
        </View>
        <View style={[styles.activityContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.activityMessage, { color: colors.textDark }]}>{item.message}</Text>
          <View style={styles.activityFooter}>
            <Text style={[styles.activityTime, { color: colors.textMuted }]}>{item.time}</Text>
            <Text style={[styles.activityStatus, { color: getStatusColor() }]}>{item.status.toUpperCase()}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderFeaturedHostel = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.featuredCard, { backgroundColor: colors.card }]}
      onPress={() => router.push(`/HostelDetails/${item.id}`)}
    >
      <View style={[styles.featuredImagePlaceholder, { backgroundColor: colors.inputBackground }]}>
        <Ionicons name="business" size={40} color={colors.textMuted} />
      </View>
      <View style={styles.featuredContent}>
        <View style={styles.featuredHeader}>
          <Text style={[styles.featuredName, { color: colors.textDark }]}>{item.name}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={10} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
        <Text style={[styles.featuredDistance, { color: colors.textMuted }]}>{item.distance} away</Text>
        <Text style={[styles.featuredPrice, { color: colors.primary }]}>{item.price}/month</Text>
        <View style={styles.amenityRow}>
          {item.amenities.slice(0, 2).map((a, i) => (
             <Text 
                key={i} 
                style={[
                    styles.miniAmenity, 
                    { color: colors.textMuted, backgroundColor: colors.inputBackground }
                ]}
             >{a}</Text>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    // 2. Applied dynamic background color (Request 2)
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      
      {/* Show loading indicator while fetching data */}
      {loading && (
        <View style={[styles.loadingOverlay, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading dashboard...</Text>
        </View>
      )}

      {/* Top Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10, backgroundColor: colors.background }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>{greeting()},</Text>
          <Text style={[styles.userName, { color: colors.textDark }]}>
            {profileData?.username || profileData?.first_name || "Guest"}
          </Text>
        </View>
        
        {/* 3. Grouped and added Profile Button (Request 1) */}
        <View style={styles.headerRight}>
            <TouchableOpacity 
                style={[styles.notificationButton, { backgroundColor: colors.card }]}
                onPress={() => router.push("/Notifications")}
            >
                <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
                {/* 2. Used dynamic background color for notification dot border (Request 2) */}
                <View style={[styles.redDot, { borderColor: colors.background }]} />
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.profileButton, { backgroundColor: colors.card }]}
                onPress={() => router.push("/Profile")}
            >
                {/* Profile Avatar */}
                {profileData?.profile_picture ? (
                  <Image 
                    source={{ uri: profileData.profile_picture }} 
                    style={styles.profileImage}
                  />
                ) : (
                  <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
                      <Text style={styles.profileInitial}>
                        {(profileData?.name || profileData?.first_name || "U")[0].toUpperCase()}
                      </Text>
                  </View>
                )}
            </TouchableOpacity>
        </View>
      </View>

      {!loading && (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
      >
        
        {/* === Hero Section: Current Hostel === */}
        <View style={styles.heroContainer}>
          {currentHostel ? (
            <TouchableOpacity activeOpacity={0.95} onPress={() => router.push("/HostelDetails")}>
              <ImageBackground
                source={{ uri: currentHostel.image || "https://via.placeholder.com/400x210" }}
                style={styles.heroCard}
                imageStyle={{ borderRadius: 24 }}
              >
                <LinearGradient
                  colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.7)"]}
                  style={styles.heroGradient}
                >
                  <View style={styles.heroTopRow}>
                    <View style={styles.liveBadge}>
                      <View style={styles.liveDot} />
                      <Text style={styles.liveText}>My Residence</Text>
                    </View>
                    <View style={[styles.roomBadge, { backgroundColor: colors.card }]}>
                      <Text style={[styles.roomBadgeText, { color: colors.textDark }]}>
                        {profileData?.room_number || "Room --"} • {profileData?.bed_number || "Bed --"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.heroBottomContent}>
                    <Text style={styles.hostelName}>{currentHostel.name || "Hostel"}</Text>
                    <View style={styles.locationRow}>
                      <Ionicons name="location" size={14} color="#ddd" />
                      <Text style={[styles.hostelAddress, { color: colors.textMuted }]}>{currentHostel.address || "Location"}</Text>
                    </View>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity activeOpacity={0.95} onPress={() => router.push("/Search")}>
              <LinearGradient
                colors={[colors.primary, "#7C3AED"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroCard}
              >
                <View style={styles.heroGradient}>
                  <View style={styles.heroTopRow}>
                    <View style={styles.liveBadge}>
                      <Ionicons name="search" size={12} color="#fff" />
                      <Text style={styles.liveText}>Available</Text>
                    </View>
                    <View style={[styles.roomBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
                      <Text style={[styles.roomBadgeText, { color: "#fff" }]}>
                        Not Assigned
                      </Text>
                    </View>
                  </View>

                  <View style={styles.heroBottomContent}>
                    <Text style={styles.hostelName}>Find Your Perfect Hostel</Text>
                    <View style={styles.locationRow}>
                      <Ionicons name="compass" size={14} color="#ddd" />
                      <Text style={[styles.hostelAddress, { color: "#f0f0f0" }]}>Browse available hostels near you</Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.browseButton}
                      onPress={() => router.push("/Search")}
                    >
                      <Text style={styles.browseButtonText}>Browse Hostels</Text>
                      <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                  
                  <Ionicons name="business-outline" size={120} color="rgba(255,255,255,0.08)" style={{ position: 'absolute', right: -20, bottom: -20 }} />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        {/* === Quick Actions (Horizontal Scroll) === */}
        <View style={styles.quickActionsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickActionsContainer}>
            {hostelQuickActions.map((action) => (
              <View key={action.id} style={{ marginRight: 20 }}>
                {renderQuickAction({ item: action })}
              </View>
            ))}
          </ScrollView>
        </View>

        {/* === Rent Wallet Card === */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Rent & Lease</Text>
            <TouchableOpacity onPress={() => router.push("/Payments")}>
              <Text style={[styles.sectionLink, { color: colors.primary }]}>History</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity activeOpacity={0.9} onPress={() => router.push("/Payments")}>
            <LinearGradient
              colors={["#4F46E5", "#7C3AED"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.rentCard}
            >
              <View style={styles.rentHeader}>
                <View>
                  <Text style={styles.rentLabel}>Current Balance</Text>
                  <Text style={styles.rentAmount}>{profileData?.balance || "K 0"}</Text>
                </View>
                <View style={[styles.rentStatusPill, { 
                  backgroundColor: (profileData?.rent_status || "pending") === 'paid' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)' 
                }]}>
                  <Text style={[styles.rentStatusText, { 
                    color: (profileData?.rent_status || "pending") === 'paid' ? '#6ee7b7' : '#fca5a5' 
                  }]}>{(profileData?.rent_status || "pending").toUpperCase()}</Text>
                </View>
              </View>

              <View style={styles.rentDetailsRow}>
                 <View style={styles.rentDetailItem}>
                    <Text style={styles.rentDetailLabel}>NEXT DUE</Text>
                    <Text style={styles.rentDetailValue}>{profileData?.next_payment_date || "N/A"}</Text>
                 </View>
                 <View style={styles.rentDetailItem}>
                    <Text style={styles.rentDetailLabel}>AMOUNT</Text>
                    <Text style={styles.rentDetailValue}>{profileData?.monthly_rent || "--"}</Text>
                 </View>
                 <View style={styles.rentDetailItem}>
                    <Text style={styles.rentDetailLabel}>LEASE ENDS</Text>
                    <Text style={styles.rentDetailValue}>{profileData?.lease_end_date || "N/A"}</Text>
                 </View>
              </View>
              
              {/* 2. Used dynamic background color for button (Request 2) */}
              <TouchableOpacity 
                style={[styles.payNowBtn, { backgroundColor: colors.card }]}
                onPress={() => router.push("/MakePayment")}
              >
                <Text style={styles.payNowText}>Make Payment</Text>
                <Ionicons name="arrow-forward" size={16} color="#4F46E5" />
              </TouchableOpacity>
              
              {/* Decorative Elements */}
              <Ionicons name="wallet-outline" size={120} color="rgba(255,255,255,0.05)" style={{ position: 'absolute', right: -20, bottom: -20 }} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* === Custom Tab Switcher === */}
        <View style={styles.tabWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabContainer}>
            {["Overview", "Services", "Maintenance"].map((tab) => {
              const key = tab.toLowerCase();
              const isActive = activeTab === key;
              return (
                <TouchableOpacity
                  key={key}
                  // 2. Used dynamic background color for inactive tab (Request 2)
                  style={[
                    styles.tabPill,
                    isActive ? { backgroundColor: colors.primary, elevation: 4 } : { backgroundColor: colors.card }
                  ]}
                  onPress={() => setActiveTab(key)}
                >
                  <Text style={[
                    styles.tabText,
                    isActive ? { color: "#fff" } : { color: colors.textMuted }
                  ]}>{tab}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* === Dynamic Tab Content === */}
        <View style={styles.contentContainer}>
          {activeTab === "services" ? (
            <View style={styles.gridContainer}>
              {hostelServices.map(service => (
                <View key={service.id} style={{ width: '48%' }}>
                  {renderServiceCard({ item: service })}
                </View>
              ))}
            </View>
          ) : activeTab === "maintenance" ? (
             <View style={styles.gridContainer}>
                {maintenanceCategories.map(cat => (
                   <View key={cat.id} style={{ width: '48%' }}>
                     {renderMaintenanceCategory({ item: cat })}
                   </View>
                ))}
             </View>
          ) : (
            <>
              {/* --- OVERVIEW TAB CONTENT --- */}

              {/* Recent Alerts Section */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                   <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Recent Alerts</Text>
                   <TouchableOpacity onPress={() => router.push("/Alerts")}>
                      <Text style={[styles.sectionLink, { color: colors.primary }]}>View All</Text>
                   </TouchableOpacity>
                </View>
                {recentAlerts.map(item => renderAlertItem(item))}
              </View>

              {/* Recent Activity Section */}
              <View style={styles.sectionContainer}>
                <Text style={[styles.sectionTitle, { color: colors.textDark, marginBottom: 16 }]}>Recent Activity</Text>
                {recentActivity.map((item, index) => renderActivityItem(item, index, recentActivity.length))}
              </View>

              {/* Featured Hostels */}
              <View style={styles.sectionContainer}>
                 <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Featured Alternatives</Text>
                    <Text style={[styles.sectionLink, { color: colors.primary }]} onPress={() => router.push("/Search")}>Explore</Text>
                 </View>
                 <FlatList
                   horizontal
                   data={featuredHostels}
                   showsHorizontalScrollIndicator={false}
                   keyExtractor={item => item.id}
                   renderItem={renderFeaturedHostel}
                   contentContainerStyle={{ paddingRight: 20 }}
                 />
              </View>

              {/* 4. Manager Contact Banner (Reduced length, increased width feel) (Request 4) */}
              {currentHostel && (
              <View style={[styles.managerBanner, { backgroundColor: colors.card }]}>
                <View style={styles.managerInfo}>
                    <Image 
                      source={{ uri: `https://ui-avatars.com/api/?name=${currentHostel.manager_name || "Manager"}&background=random` }} 
                      style={styles.managerAvatar} 
                    />
                    <View>
                      <Text style={[styles.managerTitle, { color: colors.textDark }]}>{currentHostel.manager_name || currentHostel.managerName || "Manager"}</Text>
                      <Text style={[styles.managerSubtitle, { color: colors.textMuted }]}>Hostel Manager</Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity style={[styles.actionCircle, { backgroundColor: colors.primary + "15" }]}>
                    <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionCircle, { backgroundColor: "#10b98120" }]}>
                    <Ionicons name="call-outline" size={20} color="#10b981" />
                  </TouchableOpacity>
                </View>
              </View>
              )}
            </>
          )}
        </View>

      </ScrollView>
      )}

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "500",
  },
  // Removed loadingContainer and loadingText (Request 3)
  
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 16,
    // Background is handled inline for dark mode compatibility (Request 2)
  },
  
  // New style for button grouping (Request 1)
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  greeting: { fontSize: 14, fontWeight: "500" },
  userName: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },

  // Adjusted notificationButton for spacing (Request 1)
  notificationButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 2, 
    shadowColor: "#000", 
    shadowOpacity: 0.05,
    position: 'relative',
  },

  // Added styles for Profile Button (Request 1)
  profileButton: {
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 2, 
    shadowColor: "#000", 
    shadowOpacity: 0.05,
    overflow: 'hidden'
  },
  profileAvatar: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    color: '#fff', 
    fontSize: 18,
    fontWeight: '700',
  },
  profileImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  
  // RedDot style (Request 2)
  redDot: { 
    position: 'absolute', 
    top: 10, 
    right: 12, 
    width: 8, 
    height: 8, 
    borderRadius: 4, 
    backgroundColor: '#ef4444', 
    borderWidth: 1, 
    // borderColor is handled inline via colors.background 
  }, 

  // Hero Card
  heroContainer: { paddingHorizontal: 20, marginTop: 10, marginBottom: 24 },
  heroCard: { width: "100%", height: 210, borderRadius: 24, overflow: "hidden", elevation: 10, shadowColor: "#4F46E5", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 12 },
  heroGradient: { flex: 1, padding: 20, justifyContent: "space-between" },
  heroTopRow: { flexDirection: "row", justifyContent: "space-between" },
  liveBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#10b981", marginRight: 8 },
  liveText: { color: "#fff", fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  
  // Dynamic colors for room badge (Request 2)
  roomBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 }, 
  roomBadgeText: { fontSize: 12, fontWeight: "700" }, 
  
  heroBottomContent: {},
  hostelName: { color: "#fff", fontSize: 26, fontWeight: "800", marginBottom: 4 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 },
  
  // Dynamic color for address (Request 2)
  hostelAddress: { fontSize: 13 },
  
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingTextWhite: { color: '#fbbf24', fontSize: 12, fontWeight: '600' },
  
  browseButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    paddingHorizontal: 20, 
    paddingVertical: 12, 
    borderRadius: 16, 
    alignSelf: 'flex-start',
    marginTop: 12,
    gap: 8,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  browseButtonText: { 
    fontSize: 14, 
    fontWeight: '700', 
  },

  // Quick Actions
  quickActionsWrapper: { marginBottom: 24 },
  quickActionsContainer: { paddingHorizontal: 20 },
  quickActionItem: { alignItems: "center", gap: 8, width: 70 },
  quickActionIconCircle: { width: 56, height: 56, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  quickActionText: { fontSize: 11, fontWeight: "600", textAlign: 'center' },

  // Rent Wallet Card
  sectionContainer: { paddingHorizontal: 20, marginBottom: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "800", letterSpacing: -0.5 },
  sectionLink: { fontSize: 14, fontWeight: "600" },
  rentCard: { padding: 24, borderRadius: 24, position: "relative", overflow: "hidden" },
  rentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 },
  rentLabel: { color: "rgba(255,255,255,0.8)", fontSize: 14, marginBottom: 4, fontWeight: '500' },
  rentAmount: { color: "#fff", fontSize: 32, fontWeight: "700" },
  rentStatusPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  rentStatusText: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  rentDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  rentDetailItem: {},
  rentDetailLabel: { color: "rgba(255,255,255,0.6)", fontSize: 10, fontWeight: '700', marginBottom: 4 },
  rentDetailValue: { color: "#fff", fontSize: 14, fontWeight: '600' },

  // Dynamic color for button (Request 2)
  payNowBtn: { flexDirection: "row", alignItems: "center", justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, gap: 8 },
  
  payNowText: { color: "#4F46E5", fontWeight: "700", fontSize: 14 },

  // Tabs
  tabWrapper: { marginBottom: 20 },
  tabContainer: { paddingHorizontal: 20, gap: 12 },
  // Dynamic color for tab pill (Request 2)
  tabPill: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 30 },
  tabText: { fontSize: 14, fontWeight: "700" },
  contentContainer: { minHeight: 200 },

  // Services Grid
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 20, gap: 12 },
  serviceCard: { width: "100%", padding: 16, borderRadius: 20, alignItems: "flex-start", marginBottom: 12, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
  serviceIconContainer: { width: 48, height: 48, borderRadius: 16, justifyContent: "center", alignItems: "center", marginBottom: 12 },
  serviceMeta: { width: '100%' },
  serviceName: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  servicePrice: { fontSize: 12, fontWeight: "600" },
  statusDot: { position: "absolute", top: 16, right: 16, width: 8, height: 8, borderRadius: 4 },

  // Maintenance Grid
  maintenanceCard: { width: '100%', height: 110, borderRadius: 20, overflow: 'hidden', elevation: 2, marginBottom: 12 },
  maintenanceGradient: { flex: 1, padding: 14, justifyContent: 'space-between' },
  maintenanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  maintenanceTextContainer: {},
  maintenanceName: { fontSize: 14, fontWeight: "700" },
  maintenanceExamples: { fontSize: 11 },

  // Alerts
  alertCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 12, elevation: 1 },
  alertBar: { width: 4, height: 30, borderRadius: 2, marginRight: 16 },
  alertContent: { flex: 1 },
  alertMessage: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  alertTime: { fontSize: 12 },

  // Activity Timeline
  activityRow: { flexDirection: 'row', minHeight: 70 },
  timelineContainer: { alignItems: 'center', width: 30 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 18 },
  // Dynamic color for line (Request 2)
  timelineLine: { width: 2, flex: 1, marginVertical: 4 }, 
  
  activityContent: { flex: 1, marginLeft: 8, padding: 12, borderRadius: 12, marginBottom: 12, elevation: 1 },
  activityMessage: { fontSize: 14, fontWeight: '500', marginBottom: 6 },
  activityFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  activityTime: { fontSize: 11 },
  activityStatus: { fontSize: 10, fontWeight: '700' },

  // Featured Hostels
  featuredCard: { width: 200, marginRight: 16, borderRadius: 20, padding: 12, elevation: 3, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 8, marginBottom: 10 },
  featuredImagePlaceholder: { width: "100%", height: 100, borderRadius: 16, marginBottom: 12, justifyContent: 'center', alignItems: 'center' },
  featuredContent: { paddingHorizontal: 4 },
  featuredHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  featuredName: { fontSize: 15, fontWeight: "700" },
  ratingBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#FEF9C3", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, gap: 2 },
  ratingText: { fontSize: 10, fontWeight: "700", color: "#854D0E" },
  featuredDistance: { fontSize: 12, marginBottom: 6 },
  featuredPrice: { fontSize: 14, fontWeight: "700", marginBottom: 8 },
  amenityRow: { flexDirection: 'row', gap: 6 },

  // Dynamic colors for amenity pill (Request 2)
  miniAmenity: { fontSize: 10, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },

  // Manager Banner (Request 4: Reduced length, smaller elements)
  managerBanner: { marginHorizontal: 20, padding: 16, borderRadius: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center", elevation: 2, shadowColor: "#000", shadowOpacity: 0.05 },
  managerInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  managerAvatar: { width: 44, height: 44, borderRadius: 22 },
  managerTitle: { fontSize: 14, fontWeight: "700" },
  managerSubtitle: { fontSize: 12 },
  actionCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
});