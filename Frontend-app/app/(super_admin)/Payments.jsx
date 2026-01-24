/*
Overview:
- Super admin screen for reviewing and managing payments.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Shows payment history, statuses, and actions; routed via Expo Router.
*/

// app/(super_admin)/Payments.jsx
import React, { useState } from "react";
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

// Mock data - replace with actual API data
const paymentStats = [
  { id: '1', label: 'Total Revenue', value: 'K 102,000', icon: 'wallet-outline', color: '#10b981' },
  { id: '2', label: 'Pending', value: 'K 17,000', icon: 'time-outline', color: '#f59e0b' },
  { id: '3', label: 'This Month', value: 'K 85,000', icon: 'calendar-outline', color: '#3b82f6' },
];

const recentPayments = [
  { id: "1", tenantName: "John Doe", hostelName: "Zangalume BH", amount: "K 1,200", date: "Oct 15, 2024", status: "Paid", method: "Airtel Money" },
  { id: "2", tenantName: "Jane Smith", hostelName: "Kalundu BH", amount: "K 1,900", date: "Oct 14, 2024", status: "Paid", method: "MTN Money" },
  { id: "3", tenantName: "Robert Phiri", hostelName: "Zangalume BH", amount: "K 1,200", date: "Oct 12, 2024", status: "Pending", method: "Bank Transfer" },
];

export default function Payments() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500); // Mock refresh
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'paid': return { bg: '#10b98115', text: '#10b981' };
      case 'pending': return { bg: '#f59e0b15', text: '#f59e0b' };
      default: return { bg: '#ef444415', text: '#ef4444' };
    }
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
    
    return (
      <TouchableOpacity 
        style={[styles.paymentCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
      >
        <View style={styles.cardTop}>
          <View style={styles.tenantBox}>
            <Text style={[styles.tenantName, { color: colors.textDark }]}>{item.tenantName}</Text>
            <Text style={[styles.hostelName, { color: colors.textMuted }]}>{item.hostelName}</Text>
          </View>
          <Text style={[styles.amountText, { color: colors.primary }]}>{item.amount}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.cardBottom}>
          <View style={styles.metaInfo}>
            <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
            <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.date}</Text>
            <View style={[styles.dot, { backgroundColor: colors.border }]} />
            <Text style={[styles.metaText, { color: colors.textMuted }]}>{item.method}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusTheme.bg }]}>
            <Text style={[styles.statusText, { color: statusTheme.text }]}>{item.status}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <FlatList
        data={recentPayments}
        renderItem={renderPaymentItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      />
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
});