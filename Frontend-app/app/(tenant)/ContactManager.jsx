// app/(tenant)/ContactManager.jsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  Platform,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../contexts/ThemeContext";
import { getProfile, getHostelBlocks } from "../../services/api";

export default function ContactManager() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  // Helper function to convert hex color to rgba with transparency
  const hexToRgba = (hex, alpha = 0.1) => {
    if (!hex || typeof hex !== 'string') return `rgba(30, 136, 255, ${alpha})`;
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const [loading, setLoading] = useState(true);
  const [hostelData, setHostelData] = useState(null);
  const [landlordInfo, setLandlordInfo] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      fetchContactInfo();
    }, [])
  );

  const fetchContactInfo = async () => {
    try {
      setLoading(true);
      const [profileRes, hostelRes] = await Promise.all([
        getProfile(),
        getHostelBlocks({ limit: 1 }),
      ]);

      const profile = profileRes.data;
      let hostel = profile?.hostel;

      if (!hostel && hostelRes.data?.results?.length > 0) {
        hostel = hostelRes.data.results[0];
      }

      setHostelData(hostel);

      // Extract landlord info from hostel data
      if (hostel) {
        console.log("📋 Hostel data keys:", Object.keys(hostel)); // Log all available keys
        console.log("📋 Hostel data:", JSON.stringify(hostel, null, 2)); // Full hostel data
        console.log("📋 landlord_name:", hostel.landlord_name);
        console.log("📋 landlord_phone:", hostel.landlord_phone);
        console.log("📋 landlord_email:", hostel.landlord_email);
        console.log("📋 landlord object:", hostel.landlord);
        
        // Extract with fallbacks
        let name = hostel.landlord_name || "Hostel Manager";
        let phone = hostel.landlord_phone || "";
        let email = hostel.landlord_email || "";
        
        // Additional fallback: check if landlord is nested object
        if (typeof hostel.landlord === 'object' && hostel.landlord) {
          name = name === "Hostel Manager" ? (hostel.landlord.name || hostel.landlord_name || name) : name;
          phone = phone || hostel.landlord.phone || "";
          email = email || hostel.landlord.email || "";
        }
        
        setLandlordInfo({
          name,
          phone,
          email,
        });
      }
    } catch (err) {
      console.error("Error fetching contact info:", err);
      Alert.alert("Error", "Failed to load contact information");
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phoneNumber) => {
    if (!phoneNumber) {
      Alert.alert("Contact", "Phone number not available");
      return;
    }

    const cleanPhone = phoneNumber.replace(/\s+/g, "");
    if (Platform.OS === "android") {
      Alert.alert(
        "Call Manager",
        `Call ${landlordInfo.name} at ${phoneNumber}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Call",
            onPress: () => Linking.openURL(`tel:${cleanPhone}`),
          },
        ]
      );
    } else {
      Linking.openURL(`tel:${cleanPhone}`);
    }
  };

  const handleEmail = (email) => {
    if (!email) {
      Alert.alert("Contact", "Email not available");
      return;
    }

    Linking.openURL(`mailto:${email}`);
  };

  const handleMessage = (phoneNumber) => {
    if (!phoneNumber) {
      Alert.alert("Contact", "Phone number not available");
      return;
    }

    const cleanPhone = phoneNumber.replace(/\s+/g, "");
    Linking.openURL(`sms:${cleanPhone}`);
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background, paddingTop: insets.top },
        ]}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={28} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>
            Contact Manager
          </Text>
          <View style={{ width: 28 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>
          Contact Landlord
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hostel Name Card */}
        {hostelData && (
          <View style={[styles.hostelCard, { backgroundColor: colors.card }]}>
            <View style={[styles.hostelIcon, { backgroundColor: hexToRgba(colors.primary, 0.15) }]}>
              <Ionicons name="business" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.hostelName, { color: colors.textDark }]}>
              {hostelData.name}
            </Text>
            <Text style={[styles.hostelAddress, { color: colors.textMuted }]}>
              {hostelData.address || "Location not available"}
            </Text>
          </View>
        )}

        {/* Main Contact Card */}
        {landlordInfo && (
          <View style={styles.mainWrapper}>
            <LinearGradient
              colors={[hexToRgba(colors.primary || "#1E88FF", 0.1), "transparent"]}
              style={styles.contactCard}
            >
              <View style={styles.avatarSection}>
                <View
                  style={[styles.avatar, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.avatarText}>
                    {(landlordInfo.name || "M").charAt(0).toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Name Section */}
              <View style={styles.infoSection}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  Landlord Name
                </Text>
                <Text style={[styles.value, { color: colors.textDark }]}>
                  {landlordInfo.name}
                </Text>
              </View>

              {/* Phone Section */}
              {landlordInfo.phone && (
                <View style={styles.infoSection}>
                  <Text style={[styles.label, { color: colors.textMuted }]}>
                    Phone Number
                  </Text>
                  <View style={styles.contactRow}>
                    <Ionicons
                      name="call-sharp"
                      size={18}
                      color={colors.primary}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={[styles.value, { color: colors.textDark }]}>
                      {landlordInfo.phone}
                    </Text>
                  </View>
                </View>
              )}

              {/* Email Section */}
              {landlordInfo.email && (
                <View style={styles.infoSection}>
                  <Text style={[styles.label, { color: colors.textMuted }]}>
                    Email Address
                  </Text>
                  <View style={styles.contactRow}>
                    <Ionicons
                      name="mail-sharp"
                      size={18}
                      color={colors.primary}
                      style={{ marginRight: 8 }}
                    />
                    <Text
                      style={[styles.value, { color: colors.textDark }]}
                      numberOfLines={1}
                    >
                      {landlordInfo.email}
                    </Text>
                  </View>
                </View>
              )}
            </LinearGradient>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              {landlordInfo.phone && (
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: hexToRgba(colors.primary, 0.15) },
                  ]}
                  onPress={() => handleCall(landlordInfo.phone)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="call-sharp"
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={[styles.actionButtonText, { color: colors.primary }]}>
                    Call
                  </Text>
                </TouchableOpacity>
              )}

              {landlordInfo.email && (
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: hexToRgba("#F59E0B", 0.15) },
                  ]}
                  onPress={() => handleEmail(landlordInfo.email)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="mail-sharp" size={20} color="#F59E0B" />
                  <Text style={[styles.actionButtonText, { color: "#F59E0B" }]}>
                    Email
                  </Text>
                </TouchableOpacity>
              )}

              {landlordInfo.phone && (
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: hexToRgba("#10B981", 0.15) },
                  ]}
                  onPress={() => handleMessage(landlordInfo.phone)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="chatbubble-ellipses-sharp"
                    size={20}
                    color="#10B981"
                  />
                  <Text style={[styles.actionButtonText, { color: "#10B981" }]}>
                    Message
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Info Box */}
            <View
              style={[
                styles.infoBox,
                { backgroundColor: colors.inputBackground },
              ]}
            >
              <Ionicons
                name="information-circle-sharp"
                size={18}
                color={colors.textMuted}
              />
              <Text style={[styles.infoBoxText, { color: colors.textMuted }]}>
                Contact the landlord using the buttons above for higher priority enquiries. For instant response, contact the Hostel Caretaker—their number is available at the bottom of the Home screen.
              </Text>
            </View>
          </View>
        )}

        {/* No Info State */}
        {!landlordInfo && (
          <View
            style={[
              styles.emptyState,
              { backgroundColor: colors.card },
            ]}
          >
            <Ionicons
              name="information-outline"
              size={48}
              color={colors.textMuted}
            />
            <Text style={[styles.emptyStateTitle, { color: colors.textDark }]}>
              Contact Info Unavailable
            </Text>
            <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>
              Manager contact information is not available at this time.
            </Text>
          </View>
        )}
      </ScrollView>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(229, 231, 235, 0.2)",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  hostelCard: {
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 24,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  hostelIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  hostelName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  hostelAddress: {
    fontSize: 12,
    textAlign: "center",
  },
  mainWrapper: {
    marginBottom: 24,
  },
  contactCard: {
    padding: 24,
    borderRadius: 24,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },
  avatarText: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
  },
  infoSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButtonsContainer: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    minWidth: "30%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
    gap: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  infoBoxText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  emptyState: {
    padding: 40,
    borderRadius: 20,
    alignItems: "center",
    marginVertical: 20,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 6,
  },
  emptyStateText: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },
});
