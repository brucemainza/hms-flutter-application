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
  Alert,
  Image
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";

// Mock data - Tenant's current hostel
const currentHostel = {
  id: "1",
  name: "Zangalume BH",
  address: "Zangalume, Lusaka",
  rating: 4.5,
  reviews: 36,
  image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400",
  amenities: ["WiFi", "Parking", "24/7 Security", "Laundry", "Study Room"],
  managerName: "John Manager",
  managerContact: "+260 97 123 4567",
};

// Mock tenant data
const mockTenant = {
  firstName: "Mambwe",
  lastName: "Chilebela",
  email: "mambwe@example.com",
  roomNumber: "Room 12",
  bedNumber: "Bed 3",
  checkInDate: "2024-06-01",
  leaseEndDate: "2024-12-31",
  monthlyRent: "K 1,200",
  rentStatus: "paid", // paid, pending, overdue
  nextPaymentDate: "2024-11-01",
  balance: "K 0",
};

// Hostel Services
const hostelServices = [
  { id: "1", name: "Swimming Pool", icon: "water-outline", price: "K 50/day", available: true },
  { id: "2", name: "Gym Access", icon: "fitness-outline", price: "K 80/month", available: true },
  { id: "3", name: "Laundry Service", icon: "shirt-outline", price: "K 30/load", available: true },
  { id: "4", name: "Study Room", icon: "library-outline", price: "Free", available: true },
  { id: "5", name: "Parking", icon: "car-outline", price: "K 100/month", available: true },
  { id: "6", name: "Event Hall", icon: "calendar-outline", price: "K 500/day", available: true },
];

// Maintenance issues categories
const maintenanceCategories = [
  { id: "1", name: "Plumbing", icon: "water-outline", examples: "Leaking taps, clogged drains" },
  { id: "2", name: "Electrical", icon: "flash-outline", examples: "Power outage, faulty switches" },
  { id: "3", name: "Furniture", icon: "bed-outline", examples: "Broken bed, damaged desk" },
  { id: "4", name: "HVAC", icon: "snow-outline", examples: "AC not working, heating issues" },
  { id: "5", name: "General", icon: "construct-outline", examples: "Door locks, windows" },
  { id: "6", name: "Cleaning", icon: "sparkles-outline", examples: "Room cleaning, pest control" },
];

// Quick Actions for current hostel
const hostelQuickActions = [
  { id: "1", name: "Report Issue", icon: "alert-circle-outline", screen: "MaintenanceReport" },
  { id: "2", name: "Book Service", icon: "calendar-outline", screen: "Services" },
  { id: "3", name: "Change Room", icon: "swap-horizontal-outline", screen: "RoomChange" },
  { id: "4", name: "Visitor Pass", icon: "people-outline", screen: "VisitorPass" },
  { id: "5", name: "Extend Lease", icon: "calendar-outline", screen: "LeaseExtension" },
  { id: "6", name: "Contact Manager", icon: "call-outline", screen: "ContactManager" },
];

// Recent Alerts
const recentAlerts = [
  { id: "1", type: "maintenance", message: "Scheduled water maintenance tomorrow 9AM-12PM", time: "2 hours ago", priority: "medium" },
  { id: "2", type: "service", message: "Gym will be closed for renovation next week", time: "1 day ago", priority: "low" },
  { id: "3", type: "payment", message: "Next rent payment due in 5 days", time: "2 days ago", priority: "high" },
  { id: "4", type: "event", message: "Hostel BBQ party this Saturday at 4PM", time: "3 days ago", priority: "low" },
];

// Recent Activity
const recentActivity = [
  { id: "1", type: "payment", message: "Rent payment of K 1,200 completed", time: "1 week ago", status: "success" },
  { id: "2", type: "maintenance", message: "Reported leaking faucet in bathroom", time: "3 days ago", status: "pending" },
  { id: "3", type: "service", message: "Booked swimming pool for Saturday", time: "5 days ago", status: "confirmed" },
  { id: "4", type: "complaint", message: "Noise complaint submitted", time: "1 week ago", status: "resolved" },
];

// Featured hostels (for comparison/alternative options)
const featuredHostels = [
  { id: "1", name: "Kalundu BH", price: "K 1,900", rating: 5.0, distance: "10 mins", amenities: ["WiFi", "Gym", "Pool"] },
  { id: "2", name: "Kamloops Bh", price: "K 1,100", rating: 3.9, distance: "20 mins", amenities: ["WiFi", "Parking"] },
  { id: "3", name: "Kalingalinga BH", price: "K 900", rating: 4.2, distance: "25 mins", amenities: ["WiFi", "Study Room"] },
];

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // overview, services, maintenance

  useEffect(() => {
    // Small loading simulation
    const timer = setTimeout(() => {
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getUserName = () => {
    return `${mockTenant.firstName} ${mockTenant.lastName}`;
  };

  const renderServiceCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/Services/${item.id}`)}
    >
      <View style={[styles.serviceIcon, { backgroundColor: colors.primary + "20" }]}>
        <Ionicons name={item.icon} size={24} color={colors.primary} />
      </View>
      <Text style={[styles.serviceName, { color: colors.textDark }]}>{item.name}</Text>
      <Text style={[styles.servicePrice, { color: colors.primary }]}>{item.price}</Text>
      <View style={[styles.serviceStatus, { backgroundColor: item.available ? "#10b98120" : "#ef444420" }]}>
        <Text style={[styles.serviceStatusText, { color: item.available ? "#10b981" : "#ef4444" }]}>
          {item.available ? "Available" : "Unavailable"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderMaintenanceCategory = ({ item }) => (
    <TouchableOpacity
      style={[styles.maintenanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push({
        pathname: "/MaintenanceReport",
        params: { category: item.name }
      })}
    >
      <View style={[styles.maintenanceIcon, { backgroundColor: colors.primary + "20" }]}>
        <Ionicons name={item.icon} size={24} color={colors.primary} />
      </View>
      <Text style={[styles.maintenanceName, { color: colors.textDark }]}>{item.name}</Text>
      <Text style={[styles.maintenanceExamples, { color: colors.textMuted }]} numberOfLines={2}>
        {item.examples}
      </Text>
    </TouchableOpacity>
  );

  const renderAlertItem = ({ item }) => {
    const getIcon = () => {
      switch (item.type) {
        case "maintenance":
          return "construct-outline";
        case "service":
          return "information-circle-outline";
        case "payment":
          return "cash-outline";
        case "event":
          return "calendar-outline";
        default:
          return "notifications-outline";
      }
    };

    const getPriorityColor = () => {
      switch (item.priority) {
        case "high":
          return "#ef4444";
        case "medium":
          return "#f59e0b";
        case "low":
          return "#3b82f6";
        default:
          return colors.textMuted;
      }
    };

    return (
      <TouchableOpacity
        style={[styles.alertItem, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => console.log("View alert details")}
      >
        <View style={[styles.alertIcon, { backgroundColor: getPriorityColor() + "20" }]}>
          <Ionicons name={getIcon()} size={20} color={getPriorityColor()} />
        </View>
        <View style={styles.alertContent}>
          <Text style={[styles.alertMessage, { color: colors.textDark }]}>{item.message}</Text>
          <Text style={[styles.alertTime, { color: colors.textMuted }]}>{item.time}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </TouchableOpacity>
    );
  };

  const renderActivityItem = ({ item }) => {
    const getIcon = () => {
      switch (item.type) {
        case "payment":
          return "cash-outline";
        case "maintenance":
          return "build-outline";
        case "service":
          return "checkmark-circle-outline";
        case "complaint":
          return "chatbubble-outline";
        default:
          return "time-outline";
      }
    };

    const getStatusColor = () => {
      switch (item.status) {
        case "success":
        case "confirmed":
        case "resolved":
          return "#10b981";
        case "pending":
          return "#f59e0b";
        default:
          return colors.primary;
      }
    };

    return (
      <View style={[styles.activityItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.activityIcon, { backgroundColor: getStatusColor() + "20" }]}>
          <Ionicons name={getIcon()} size={20} color={getStatusColor()} />
        </View>
        <View style={styles.activityContent}>
          <Text style={[styles.activityMessage, { color: colors.textDark }]}>{item.message}</Text>
          <Text style={[styles.activityTime, { color: colors.textMuted }]}>{item.time}</Text>
        </View>
      </View>
    );
  };

  const renderFeaturedHostel = ({ item }) => (
    <TouchableOpacity
      style={[styles.featuredHostelCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/HostelDetails/${item.id}`)}
    >
      <View style={[styles.hostelImage, { backgroundColor: colors.inputBackground }]}>
        <Ionicons name="business-outline" size={32} color={colors.textMuted} />
      </View>
      <View style={styles.hostelInfo}>
        <Text style={[styles.hostelName, { color: colors.textDark }]}>{item.name}</Text>
        <View style={styles.hostelDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={[styles.detailText, { color: colors.textMuted }]}>{item.rating}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textMuted }]}>{item.distance}</Text>
          </View>
        </View>
        <Text style={[styles.hostelPrice, { color: colors.primary }]}>{item.price}/month</Text>
        <View style={styles.amenitiesRow}>
          {item.amenities.slice(0, 2).map((amenity, index) => (
            <View key={index} style={[styles.amenityBadge, { backgroundColor: colors.primary + "10" }]}>
              <Text style={[styles.amenityText, { color: colors.primary }]}>{amenity}</Text>
            </View>
          ))}
          {item.amenities.length > 2 && (
            <Text style={[styles.moreAmenities, { color: colors.textMuted }]}>+{item.amenities.length - 2}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderQuickAction = ({ item }) => (
    <TouchableOpacity
      style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/${item.screen}`)}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: colors.primary + "20" }]}>
        <Ionicons name={item.icon} size={24} color={colors.primary} />
      </View>
      <Text style={[styles.quickActionText, { color: colors.textDark }]}>{item.name}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading your hostel experience...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>{greeting()}!</Text>
          <Text style={[styles.userName, { color: colors.textDark }]}>{getUserName()}</Text>
        </View>
        <TouchableOpacity 
          style={styles.notificationButton}
          onPress={() => router.push("/Notifications")}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
          <View style={[styles.notificationBadge, { backgroundColor: colors.primary }]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Current Hostel Info */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Your Hostel</Text>
            <TouchableOpacity onPress={() => router.push("/HostelDetails")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>View Details</Text>
            </TouchableOpacity>
          </View>
          
          <View style={[styles.hostelCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.hostelCardHeader}>
              <View style={[styles.hostelImageLarge, { backgroundColor: colors.inputBackground }]}>
                <Ionicons name="business" size={48} color={colors.primary} />
              </View>
              <View style={styles.hostelCardInfo}>
                <Text style={[styles.hostelCardName, { color: colors.textDark }]}>{currentHostel.name}</Text>
                <View style={styles.hostelCardDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="location-outline" size={14} color={colors.textMuted} />
                    <Text style={[styles.detailText, { color: colors.textMuted }]}>{currentHostel.address}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="star" size={14} color="#FFD700" />
                    <Text style={[styles.detailText, { color: colors.textMuted }]}>
                      {currentHostel.rating} ({currentHostel.reviews} reviews)
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            
            <View style={styles.tenantInfo}>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Your Room:</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {mockTenant.roomNumber} • {mockTenant.bedNumber}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Monthly Rent:</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>{mockTenant.monthlyRent}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Lease Ends:</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>{mockTenant.leaseEndDate}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark, paddingHorizontal: 16, marginBottom: 12 }]}>
            Quick Actions
          </Text>
          <FlatList
            data={hostelQuickActions}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={renderQuickAction}
            contentContainerStyle={styles.quickActionsList}
          />
        </View>

        {/* Rent Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Rent Summary</Text>
            <TouchableOpacity onPress={() => router.push("/Payments")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>Payment History</Text>
            </TouchableOpacity>
          </View>
          
          <View style={[styles.rentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.rentHeader}>
              <View>
                <Text style={[styles.rentMonth, { color: colors.textMuted }]}>Current Balance</Text>
                <Text style={[styles.rentAmount, { color: colors.textDark }]}>{mockTenant.balance}</Text>
              </View>
              <View style={[styles.rentStatusBadge, { 
                backgroundColor: mockTenant.rentStatus === "paid" ? "#10b98120" : 
                                mockTenant.rentStatus === "overdue" ? "#ef444420" : "#f59e0b20"
              }]}>
                <Text style={[styles.rentStatusText, { 
                  color: mockTenant.rentStatus === "paid" ? "#10b981" : 
                         mockTenant.rentStatus === "overdue" ? "#ef4444" : "#f59e0b"
                }]}>
                  {mockTenant.rentStatus.charAt(0).toUpperCase() + mockTenant.rentStatus.slice(1)}
                </Text>
              </View>
            </View>
            
            <View style={styles.rentDetails}>
              <View style={styles.rentDetailRow}>
                <Text style={[styles.rentDetailLabel, { color: colors.textMuted }]}>Next Payment:</Text>
                <Text style={[styles.rentDetailValue, { color: colors.textDark }]}>
                  {mockTenant.monthlyRent} on {mockTenant.nextPaymentDate}
                </Text>
              </View>
              <View style={styles.rentDetailRow}>
                <Text style={[styles.rentDetailLabel, { color: colors.textMuted }]}>Room:</Text>
                <Text style={[styles.rentDetailValue, { color: colors.textDark }]}>
                  {mockTenant.roomNumber} • {mockTenant.bedNumber}
                </Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={[styles.payButton, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/MakePayment")}
            >
              <Ionicons name="card-outline" size={20} color="#fff" />
              <Text style={styles.payButtonText}>Make Payment</Text>
            </TouchableOpacity>
          </View>
        </View>

         {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabContainer}
        contentContainerStyle={styles.tabContent}
      >
        <TouchableOpacity
          style={[styles.tab, activeTab === "overview" && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab("overview")}
        >
          <Text style={[styles.tabText, activeTab === "overview" && { color: "#fff" }]}>
            Overview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "services" && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab("services")}
        >
          <Text style={[styles.tabText, activeTab === "services" && { color: "#fff" }]}>
            Services
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "maintenance" && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab("maintenance")}
        >
          <Text style={[styles.tabText, activeTab === "maintenance" && { color: "#fff" }]}>
            Maintenance
          </Text>
        </TouchableOpacity>
      </ScrollView>


        {/* Conditional Content Based on Active Tab */}
        {activeTab === "services" ? (
          <>
            {/* Hostel Services */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Hostel Services</Text>
                <TouchableOpacity onPress={() => router.push("/Services")}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>View All</Text>
                </TouchableOpacity>
              </View>
              
              <FlatList
                data={hostelServices}
                keyExtractor={(item) => item.id}
                numColumns={2}
                scrollEnabled={false}
                renderItem={renderServiceCard}
                columnWrapperStyle={styles.servicesGrid}
                contentContainerStyle={styles.servicesList}
              />
            </View>
          </>
        ) : activeTab === "maintenance" ? (
          <>
            {/* Maintenance Categories */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Report Maintenance Issue</Text>
                <TouchableOpacity onPress={() => router.push("/MaintenanceHistory")}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>History</Text>
                </TouchableOpacity>
              </View>
              
              <FlatList
                data={maintenanceCategories}
                keyExtractor={(item) => item.id}
                numColumns={2}
                scrollEnabled={false}
                renderItem={renderMaintenanceCategory}
                columnWrapperStyle={styles.maintenanceGrid}
                contentContainerStyle={styles.maintenanceList}
              />
            </View>
          </>
        ) : (
          <>
            {/* Recent Alerts */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Recent Alerts</Text>
                <TouchableOpacity onPress={() => router.push("/Alerts")}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.alertsList}>
                {recentAlerts.map((item) => (
                  <View key={item.id}>
                    {renderAlertItem({ item })}
                  </View>
                ))}
              </View>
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
          </>
        )}

        {/* Featured Hostels (Alternative Options) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Featured Hostels</Text>
            <TouchableOpacity onPress={() => router.push("/Search")}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>Explore More</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={featuredHostels}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={renderFeaturedHostel}
            contentContainerStyle={styles.featuredHostelsList}
          />
        </View>

        {/* Contact Manager */}
        <View style={styles.section}>
          <View style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.contactHeader}>
              <Ionicons name="person-circle-outline" size={40} color={colors.primary} />
              <View style={styles.contactInfo}>
                <Text style={[styles.contactName, { color: colors.textDark }]}>{currentHostel.managerName}</Text>
                <Text style={[styles.contactRole, { color: colors.textMuted }]}>Hostel Manager</Text>
              </View>
            </View>
            <Text style={[styles.contactMessage, { color: colors.textMuted }]}>
              Need help? Contact your hostel manager for any queries or assistance.
            </Text>
            <View style={styles.contactButtons}>
              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: colors.primary + "20" }]}
                onPress={() => console.log("Call manager")}
              >
                <Ionicons name="call-outline" size={20} color={colors.primary} />
                <Text style={[styles.contactButtonText, { color: colors.primary }]}>Call</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/Chat")}
              >
                <Ionicons name="chatbubble-outline" size={20} color="#fff" />
                <Text style={[styles.contactButtonText, { color: "#fff" }]}>Message</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  greeting: { fontSize: 18, marginBottom: 2 },
  userName: { fontSize: 22, fontWeight: "500" },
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
  tabContainer: {
    maxHeight: 50,
    marginBottom: 8,
  },
  tabContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
    marginBottom: 2,
  },
  scrollView: { flex: 1 },
  section: { marginBottom: 24 },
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
  hostelCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
  },
  hostelCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  hostelImageLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  hostelCardInfo: { flex: 1 },
  hostelCardName: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  hostelCardDetails: {
    gap: 6,
  },
  tenantInfo: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLabel: { fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: "600" },
  quickActionsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  quickActionCard: {
    width: 100,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  quickActionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  rentCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
  },
  rentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  rentMonth: { fontSize: 14, marginBottom: 4 },
  rentAmount: { fontSize: 28, fontWeight: "700" },
  rentStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  rentStatusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  rentDetails: {
    gap: 8,
    marginBottom: 16,
  },
  rentDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rentDetailLabel: { fontSize: 14 },
  rentDetailValue: { fontSize: 14, fontWeight: "500" },
  payButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  payButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  servicesList: {
    paddingHorizontal: 16,
  },
  servicesGrid: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  serviceCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  serviceIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    textAlign: "center",
  },
  servicePrice: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  serviceStatus: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  serviceStatusText: {
    fontSize: 10,
    fontWeight: "600",
  },
  maintenanceList: {
    paddingHorizontal: 16,
  },
  maintenanceGrid: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  maintenanceCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  maintenanceIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  maintenanceName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    textAlign: "center",
  },
  maintenanceExamples: {
    fontSize: 10,
    textAlign: "center",
    lineHeight: 14,
  },
  alertsList: {
    paddingHorizontal: 16,
  },
  alertItem: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertMessage: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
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
  featuredHostelsList: {
    paddingHorizontal: 16,
  },
  featuredHostelCard: {
    width: 200,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
  },
  hostelImage: {
    width: "100%",
    height: 100,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  hostelInfo: {
    flex: 1,
  },
  hostelName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  hostelDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailText: {
    fontSize: 12,
    marginLeft: 4,
  },
  hostelPrice: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  amenitiesRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  amenityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 4,
  },
  amenityText: {
    fontSize: 10,
  },
  moreAmenities: {
    fontSize: 10,
    fontStyle: "italic",
  },
  contactCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  contactInfo: {
    marginLeft: 12,
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  contactRole: {
    fontSize: 14,
  },
  contactMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  contactButtons: {
    flexDirection: "row",
    gap: 12,
  },
  contactButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
});