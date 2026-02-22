/*
Overview:
- Super admin screen for listing and managing applications.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Shows application states, filters, and actions; routed via Expo Router.
*/

// app/(super_admin)/Applications.jsx
import React, { useEffect, useState, useCallback } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  RefreshControl,
  Platform
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as FileSystem from "expo-file-system/legacy";
import FileViewer from 'react-native-file-viewer';
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import { getLandlordApplications, reviewApplication, getAuthToken, API_BASE } from "../../services/api";

// Include all application statuses from the model
const filterTabs = [
  "All",
  "Pending",
  "Offered",
  "Accepted",
  "Paid",
  "Rejected",
  "Expired",
  "Cancelled",
];

export default function Applications() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    fetchApplications();
  }, []);

  // Refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchApplications();
    }, [])
  );

  const formatDateShort = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "N/A";
    const dd = String(date.getDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mmm = months[date.getMonth()];
    const yyyy = date.getFullYear();
    return `${dd}-${mmm}-${yyyy}`;
  };

  const fetchApplications = async () => {
    try {
      const res = await getLandlordApplications();
      // Map backend response to frontend format
      const mappedData = res.data.map(app => ({
        ...app,
        tenant_name: app.applicant?.name || 'Unknown Tenant',
        tenant_phone: app.applicant?.phone || 'N/A',
        hostel_name: app.block || 'Unknown Hostel',
        applied_date: formatDateShort(app.created_at)
      }));
      setApplications(mappedData);
    } catch (e) {
      Alert.alert("Error", "Failed to load applications");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const downloadContract = async (contractId, hostelName) => {
    try {
      const baseUrl = API_BASE || "http://localhost:8000";
      const token = await getAuthToken();
      
      // Use the dedicated download endpoint
      const pdfUrl = `${baseUrl}/apply/contracts/${contractId}/download/`;
      
      // Download the PDF file
      const filename = `${hostelName.replace(/\s+/g, '_')}_contract_${contractId}.pdf`;
      const fileUri = FileSystem.documentDirectory + filename;

      const downloadResult = await FileSystem.downloadAsync(pdfUrl, fileUri, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Download result:", downloadResult);

      if (downloadResult.status !== 200) {
        Alert.alert("Error", `Failed to download contract (Status: ${downloadResult.status})`);
        return;
      }

      // Verify file was downloaded
      const fileInfo = await FileSystem.getInfoAsync(downloadResult.uri);
      console.log("File info:", fileInfo);
      
      if (!fileInfo.exists) {
        Alert.alert("Error", "Downloaded file does not exist");
        return;
      }

      // Open the PDF directly with the default viewer
      await FileViewer.open(downloadResult.uri, {
        displayName: filename,
        showOpenWithDialog: false, // Don't show "Open with" dialog
        showAppsSuggestions: false, // Don't show app suggestions
      });
    } catch (e) {
      console.error("Failed to open contract:", e);
      Alert.alert("Error", "Failed to open contract: " + e.message);
    }
  };

  const filteredApplications = applications.filter(app => {
    if (activeFilter === "All") return true;
    const status = (app.status || "").toLowerCase();
    return status === activeFilter.toLowerCase();
  });

  const getStatusStyle = (statusRaw) => {
    const status = (statusRaw || "").toLowerCase();
    switch (status) {
      case 'approved':
      case 'accepted':
        return { bg: '#10b98115', text: '#10b981' };
      case 'paid':
        return { bg: '#2563eb15', text: '#2563eb' }; // primary-ish blue
      case 'offered':
        return { bg: '#3b82f615', text: '#3b82f6' };
      case 'rejected':
        return { bg: '#ef444415', text: '#ef4444' };
      case 'expired':
        return { bg: '#6b728015', text: '#6b7280' };
      case 'cancelled':
        return { bg: '#9ca3af20', text: '#6b7280' };
      case 'pending':
      default:
        return { bg: '#f59e0b15', text: '#f59e0b' };
    }
  };

  const renderApplicationCard = ({ item }) => {
    const statusStyle = getStatusStyle(item.status);
    
    return (
      <TouchableOpacity 
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => router.push(`/(super_admin)/ApplicationDetails?id=${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.tenantInfo}>
            <Text style={[styles.tenantName, { color: colors.textDark }]}>{item.tenant_name}</Text>
            <Text style={[styles.hostelName, { color: colors.textMuted }]}>{item.hostel_name}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <View style={[styles.iconBox, { backgroundColor: colors.primary + '10' }]}>
              <Ionicons name="calendar-outline" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.detailText, { color: colors.textDark }]}>{item.applied_date}</Text>
          </View>

          <View style={styles.detailItem}>
            <View style={[styles.iconBox, { backgroundColor: colors.primary + '10' }]}>
              <Ionicons name="call-outline" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.detailText, { color: colors.textDark }]}>{item.tenant_phone}</Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.viewButton, { backgroundColor: colors.primary, flex: 1 }]}
            onPress={() => router.push(`/(super_admin)/ApplicationDetails?id=${item.id}`)}
          >
            <Text style={styles.viewButtonText}>Review</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </TouchableOpacity>
          {item.has_contract && ['accepted', 'paid'].includes((item.status || '').toLowerCase()) && (
            <TouchableOpacity 
              style={[styles.contractButton, { backgroundColor: "#10b981", flex: 1 }]}
              onPress={() => downloadContract(item.contract_id, item.hostel_name)}
            >
              <Ionicons name="download-outline" size={16} color="#fff" />
              <Text style={styles.viewButtonText}>Contract</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>Management</Text>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>Applications</Text>
        </View>
        <TouchableOpacity 
          style={[styles.refreshBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={fetchApplications}
        >
          <Ionicons name="reload" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Modern Filter Tabs */}
      <View style={styles.filterWrapper}>
        <FlatList
          horizontal
          data={filterTabs}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setActiveFilter(item)}
              style={[
                styles.filterTab,
                { backgroundColor: activeFilter === item ? colors.primary : colors.card, borderColor: colors.border }
              ]}
            >
              <Text style={[
                styles.filterTabText,
                { color: activeFilter === item ? "#fff" : colors.textMuted }
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredApplications}
          renderItem={renderApplicationCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={fetchApplications} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={60} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No {activeFilter.toLowerCase()} applications</Text>
            </View>
          }
        />
      )}

      <LandlordBottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerSubtitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  refreshBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  
  filterWrapper: { marginBottom: 15 },
  filterList: { paddingHorizontal: 20, gap: 10 },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  filterTabText: { fontSize: 14, fontWeight: '700' },

  listContent: { paddingHorizontal: 20, paddingBottom: 120 },
  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  tenantInfo: { flex: 1 },
  tenantName: { fontSize: 18, fontWeight: '800', marginBottom: 2 },
  hostelName: { fontSize: 13, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },

  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 15, marginBottom: 20 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBox: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  detailText: { fontSize: 14, fontWeight: '600' },

  buttonContainer: { flexDirection: 'row', gap: 10 },
  viewButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 14, 
    borderRadius: 16, 
    gap: 8 
  },
  contractButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 6,
  },
  viewButtonText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 80 },
  emptyText: { marginTop: 16, fontSize: 15, fontWeight: '600' },
});