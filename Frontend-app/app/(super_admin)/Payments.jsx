/*
Overview:
- Super admin screen for reviewing and managing payments.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Shows payment history, statuses, and actions; routed via Expo Router.
*/

// app/(super_admin)/Payments.jsx
import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  RefreshControl, 
  ActivityIndicator 
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import { getLandlordPaymentHistory } from "../../services/api";

export default function Payments() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentStats, setPaymentStats] = useState([
    { id: '1', label: 'Total Revenue', value: 'K 0', icon: 'wallet-outline', color: '#10b981' },
    { id: '2', label: 'Pending', value: 'K 0', icon: 'time-outline', color: '#f59e0b' },
    { id: '3', label: 'This Month', value: 'K 0', icon: 'calendar-outline', color: '#3b82f6' },
  ]);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getLandlordPaymentHistory({ limit: 50 });
      const paymentData = Array.isArray(res?.data?.results) ? res.data.results : 
                          Array.isArray(res?.data) ? res.data : [];
      
      console.log("Fetched payments:", paymentData);
      setPayments(paymentData);
      
      // Calculate stats from payment data
      calculateStats(paymentData);
    } catch (err) {
      console.error("Failed to fetch payments:", err);
      setError(err.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (paymentData) => {
    // Calculate total revenue (sum of all successful payments)
    const totalRevenue = paymentData
      .filter(p => p.status?.toLowerCase() === 'success' || p.status?.toLowerCase() === 'paid')
      .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    
    // Calculate pending (sum of pending payments)
    const pendingAmount = paymentData
      .filter(p => p.status?.toLowerCase() === 'pending')
      .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    
    // Calculate this month (payments from current month)
    const now = new Date();
    const thisMonthRevenue = paymentData
      .filter(p => {
        const paymentDate = new Date(p.created_at || p.date);
        return paymentDate.getMonth() === now.getMonth() && 
               paymentDate.getFullYear() === now.getFullYear() &&
               (p.status?.toLowerCase() === 'success' || p.status?.toLowerCase() === 'paid');
      })
      .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    
    setPaymentStats([
      { id: '1', label: 'Total Revenue', value: `K ${totalRevenue.toLocaleString()}`, icon: 'wallet-outline', color: '#10b981' },
      { id: '2', label: 'Pending', value: `K ${pendingAmount.toLocaleString()}`, icon: 'time-outline', color: '#f59e0b' },
      { id: '3', label: 'This Month', value: `K ${thisMonthRevenue.toLocaleString()}`, icon: 'calendar-outline', color: '#3b82f6' },
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPayments();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'paid': return { bg: '#10b98115', text: '#10b981' };
      case 'pending': return { bg: '#f59e0b15', text: '#f59e0b' };
      default: return { bg: '#ef444415', text: '#ef4444' };
    }
  };

  const formatDateShort = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";
    const dd = String(date.getDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mmm = months[date.getMonth()];
    const yyyy = date.getFullYear();
    return `${dd}-${mmm}-${yyyy}`;
  };

  const renderHeader = () => (
    <View>
      {/* Header Title */}
      <View style={styles.headerContainer}>
        <View>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>Financials</Text>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>Payments</Text>
        </View>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="download-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Stats Cards Scroll */}
      <FlatList
        horizontal
        data={paymentStats}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.statsList}
        renderItem={({ item }) => (
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconCircle, { backgroundColor: item.color + '15' }]}>
              <Ionicons name={item.icon} size={20} color={item.color} />
            </View>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{item.label}</Text>
            <Text style={[styles.statValue, { color: colors.textDark }]}>{item.value}</Text>
          </View>
        )}
      />

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Recent Transactions</Text>
        <TouchableOpacity><Text style={{ color: colors.primary, fontWeight: '700' }}>See All</Text></TouchableOpacity>
      </View>
    </View>
  );

  const renderPaymentItem = ({ item }) => {
    const statusTheme = getStatusColor(item.status);
    
    // Format the date
    const formattedDate = formatDateShort(item.created_at || item.date);
    
    // Extract tenant name with fallback chain
    let tenantName = "Unknown Tenant";
    if (item.payer_name) {
      tenantName = item.payer_name;
    } else if (item.contract?.application?.applicant) {
      const applicant = item.contract.application.applicant;
      const firstName = applicant.first_name || applicant.name || "";
      const lastName = applicant.last_name || "";
      tenantName = `${firstName} ${lastName}`.trim() || "Unknown Tenant";
    } else if (item.applicant) {
      const firstName = item.applicant.first_name || item.applicant.name || "";
      const lastName = item.applicant.last_name || "";
      tenantName = `${firstName} ${lastName}`.trim() || "Unknown Tenant";
    }
    
    // Extract hostel name with fallback chain
    const hostelName = item.hostel_name || 
                       item.contract?.application?.block?.name || 
                       item.contract?.block?.name || 
                       "Unknown Hostel";
    
    const amount = `K ${parseFloat(item.amount).toLocaleString()}`;
    const method = item.payment_method?.replace(/_/g, ' ') || "Unknown Method";
    
    return (
      <TouchableOpacity 
        style={[styles.paymentCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
      >
        <View style={styles.cardTop}>
          <View style={styles.tenantBox}>
            <Text style={[styles.tenantName, { color: colors.textDark }]}>{tenantName}</Text>
            <Text style={[styles.hostelName, { color: colors.textMuted }]}>{hostelName}</Text>
          </View>
          <Text style={[styles.amountText, { color: colors.primary }]}>{amount}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.cardBottom}>
          <View style={styles.metaInfo}>
            <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.metaText, { color: colors.textMuted }]}>{formattedDate}</Text>
            <View style={[styles.dot, { backgroundColor: colors.border }]} />
            <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>{method}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusTheme.bg }]}>
            <Text style={[styles.statusText, { color: statusTheme.text }]}>{item.status_display || item.status}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {loading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 }}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.primary} />
          <Text style={{ marginTop: 12, color: colors.textDark }}>{error}</Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={fetchPayments}
          >
            <Text style={{ color: "#fff", fontSize: 14, fontWeight: "600" }}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={payments}
          renderItem={renderPaymentItem}
          keyExtractor={(item) => item.id.toString()}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={{ alignItems: "center", paddingVertical: 40 }}>
              <Ionicons name="wallet-outline" size={48} color={colors.textMuted} />
              <Text style={{ marginTop: 12, fontSize: 16, color: colors.textDark, fontWeight: "600" }}>
                No Payments
              </Text>
              <Text style={{ marginTop: 6, color: colors.textMuted, fontSize: 14 }}>
                No payment transactions found
              </Text>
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
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerSubtitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  actionBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  
  statsList: { paddingHorizontal: 20, gap: 12, marginBottom: 30 },
  statCard: {
    width: 150,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  iconCircle: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statLabel: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '800' },

  sectionHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    marginBottom: 15 
  },
  sectionTitle: { fontSize: 18, fontWeight: '700' },

  listContent: { paddingBottom: 120 },
  paymentCard: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tenantBox: { flex: 1 },
  tenantName: { fontSize: 17, fontWeight: '700', marginBottom: 2 },
  hostelName: { fontSize: 12, fontWeight: '500' },
  amountText: { fontSize: 18, fontWeight: '800' },
  
  divider: { height: 1, width: '100%', backgroundColor: '#eee', marginVertical: 15 },
  
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaInfo: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 12, marginLeft: 4, fontWeight: '500' },
  dot: { width: 4, height: 4, borderRadius: 2, marginHorizontal: 8 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  retryButton: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
});