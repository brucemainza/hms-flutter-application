// app/(landlord)/Home.jsx
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

const { width } = Dimensions.get("window");

const chartData = [
  { month: "Jul", amount: 45000 },
  { month: "Aug", amount: 52000 },
  { month: "Sep", amount: 48000 },
  { month: "Oct", amount: 61000 },
  { month: "Nov", amount: 55000 },
  { month: "Dec", amount: 67000 },
];

const tenants = [
  { name: "Chanda Mwila", hostel: "Chalala Heights", status: "Paid for Dec", dueDate: "Dec 15, 2024" },
  { name: "Thandiwe Phiri", hostel: "Kabulonga Student Lodge", status: "Pending Dec rent", dueDate: "Dec 1, 2024" },
  { name: "Ruth Zulu", hostel: "Roma Park Boarding House", status: "Late payment", dueDate: "Dec 5, 2024" },
];

const damageReports = [
  { hostel: "Chalala Heights", issue: "Broken window in Room 204", status: "Pending Review" },
  { hostel: "Kabulonga Student Lodge", issue: "Leaking faucet in bathroom", status: "In Progress" },
];

export default function LandlordHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedHostelForLink, setSelectedHostelForLink] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [damageReportsOpen, setDamageReportsOpen] = useState(true);

  const generateLink = useCallback(() => {
    const link = `https://propertyhub.app/register?hostel=${selectedHostelForLink}`;
    setGeneratedLink(link);
  }, [selectedHostelForLink]);

  const copyLink = () => {
    Alert.alert("Link Copied", "Registration link copied to clipboard.");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 15 }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>{getGreeting()},</Text>
          <Text style={[styles.userName, { color: colors.textDark }]}>John Doe</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={[styles.notificationButton, { backgroundColor: colors.card }]}>
            <Ionicons name="notifications-sharp" size={24} color={colors.textDark} />
            <View style={[styles.redDot, { borderColor: colors.background }]} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.profileButton, { backgroundColor: colors.card }]}>
            <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.profileInitial}>JD</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        
        {/* STATS GRID - Expanded padding and border radius */}
        <View style={styles.grid}>
          <StatCard label="Rent Collected" value="K 67,400" icon="cash-sharp" color={colors.primary} sub="This Month" />
          <StatCard label="Outstanding" value="K 8,200" icon="trending-up-sharp" color="#ef4444" sub="2 tenants overdue" />
          <StatCard label="Total Tenants" value="124" icon="people-sharp" color="#3b82f6" sub="Across all hostels" />
          <StatCard label="Managed" value="4" icon="business-sharp" color="#10b981" sub="+ Add Hostel" />
        </View>

        {/* ONBOARDING ACTION - Full Bleed Card */}
        <View style={styles.sectionContainer}>
          <LinearGradient colors={["#4F46E5", "#7C3AED"]} style={styles.actionCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Text style={styles.actionTitle}>Onboard Existing Tenants</Text>
            <Text style={styles.actionDesc}>Generate registration links for your tenants to create accounts instantly.</Text>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setModalOpen(true)}>
              <Ionicons name="add-circle-outline" size={20} color="#4F46E5" />
              <Text style={styles.actionBtnText}>Generate Tenant Link</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* RENT SUMMARY & 6-MONTH CHART - Enlarged container */}
        <View style={styles.sectionContainer}>
          <View style={[styles.cardContainer, { backgroundColor: colors.card }]}>
            <View style={styles.sectionHeaderExpanded}>
              <View>
                <Text style={[styles.cardTitle, { color: colors.textDark }]}>Rent Summary</Text>
                <Text style={[styles.cardSub, { color: colors.textMuted }]}>Overview & History</Text>
              </View>
              <TouchableOpacity 
                style={[styles.miniActionBtn, { backgroundColor: colors.primary + "15" }]}
                onPress={() => router.push("/RentOverview")}
              >
                <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>Detailed View</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
            
            <View style={{ marginBottom: 30, marginTop: 10 }}>
              <ProgressBar label="Expected Rent" amount="K 75,600" progress={1} color={colors.border} />
              <ProgressBar label="Collected Rent" amount="K 67,400" progress={0.89} color={colors.primary} />
              <ProgressBar label="Outstanding Rent" amount="K 8,200" progress={0.11} color="#ef4444" />
            </View>

            <Text style={[styles.innerTitle, { color: colors.textDark }]}>Collection History (6 mo)</Text>
            <View style={styles.chartWrapper}>
              {chartData.map((data, idx) => (
                <View key={idx} style={styles.chartCol}>
                  <View style={styles.chartBarContainer}>
                    <View 
                      style={[
                        styles.chartBar, 
                        { 
                          height: (data.amount / 70000) * 100, 
                          backgroundColor: idx === chartData.length - 1 ? colors.primary : colors.primary + "40" 
                        }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.chartLabel, { color: colors.textMuted }]}>{data.month}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* TENANT STATUS - Larger Rows */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderExpanded}>
            <Text style={[styles.cardTitle, { color: colors.textDark }]}>Tenant Status</Text>
            <TouchableOpacity><Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>View All</Text></TouchableOpacity>
          </View>
          {tenants.map((t, i) => (
            <View key={i} style={[styles.listItem, { backgroundColor: colors.card }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.listName, { color: colors.textDark }]}>{t.name}</Text>
                <Text style={[styles.listSub, { color: colors.textMuted }]}>{t.hostel}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.listStatus, { color: colors.primary }]}>{t.status}</Text>
                <Text style={[styles.listSub, { color: colors.textMuted }]}>{t.dueDate}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* DAMAGE REPORTS */}
        <View style={styles.sectionContainer}>
          <TouchableOpacity style={styles.sectionHeaderExpanded} onPress={() => setDamageReportsOpen(!damageReportsOpen)}>
            <Text style={[styles.cardTitle, { color: colors.textDark }]}>Recent Damage Reports</Text>
            <Ionicons name={damageReportsOpen ? "chevron-up" : "chevron-down"} size={22} color={colors.textMuted} />
          </TouchableOpacity>
          
          {damageReportsOpen && damageReports.map((r, i) => (
            <View key={i} style={[styles.reportItem, { backgroundColor: colors.card, borderLeftColor: r.status === 'In Progress' ? colors.primary : '#f59e0b' }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.listName, { color: colors.textDark }]}>{r.hostel}</Text>
                <Text style={[styles.listSub, { color: colors.textMuted }]}>{r.issue}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: r.status === 'In Progress' ? colors.primary + '15' : '#f59e0b15' }]}>
                <Text style={[styles.badgeText, { color: r.status === 'In Progress' ? colors.primary : '#d97706' }]}>{r.status}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* MODAL */}
      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textDark }]}>Generate Link</Text>
              <TouchableOpacity onPress={() => { setModalOpen(false); setGeneratedLink(""); }}>
                <Ionicons name="close" size={28} color={colors.textDark} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.label, { color: colors.textMuted, marginBottom: 12 }]}>Hostel Identifier</Text>
            <TextInput 
              style={[styles.input, { color: colors.textDark, borderColor: colors.border }]} 
              placeholder="e.g. chalala-heights"
              onChangeText={setSelectedHostelForLink}
              placeholderTextColor="#999"
            />
            {generatedLink ? (
              <View style={styles.linkBox}>
                <Text style={[styles.linkText, { color: colors.primary }]} numberOfLines={1}>{generatedLink}</Text>
                <TouchableOpacity onPress={copyLink}><Ionicons name="copy-outline" size={22} color={colors.primary} /></TouchableOpacity>
              </View>
            ) : null}
            <TouchableOpacity style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={generateLink}>
              <Text style={styles.submitBtnText}>Generate Registration Link</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <LandlordBottomNav />
    </View>
  );
}

// --- Helper Components ---
function StatCard({ label, value, icon, color, sub }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card }]}>
      <View style={styles.statTop}><Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text><Ionicons name={icon} size={16} color={colors.textMuted} /></View>
      <Text style={[styles.statValue, { color: colors.textDark }]}>{value}</Text>
      <Text style={[styles.statSub, { color: colors.textMuted }]}>{sub}</Text>
    </View>
  );
}

function ProgressBar({ label, amount, progress, color }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 18 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ fontSize: 13, color: colors.textMuted }}>{label}</Text>
        <Text style={{ fontSize: 14, fontWeight: '700', color: colors.textDark }}>{amount}</Text>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' }}>
        <View style={{ height: '100%', width: `${progress * 100}%`, backgroundColor: color }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingBottom: 20 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 14, fontWeight: "500" },
  userName: { fontSize: 26, fontWeight: "800", letterSpacing: -0.8 },
  notificationButton: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  profileButton: { width: 50, height: 50, borderRadius: 25, overflow: 'hidden' },
  profileAvatar: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  profileInitial: { color: '#fff', fontSize: 18, fontWeight: '700' },
  redDot: { position: 'absolute', top: 14, right: 14, width: 10, height: 10, borderRadius: 5, backgroundColor: '#ef4444', borderWidth: 2 },
  
  grid: { paddingHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 10 },
  statCard: { width: '48%', padding: 20, borderRadius: 24, marginBottom: 15, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statLabel: { fontSize: 13, fontWeight: '600' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statSub: { fontSize: 11, marginTop: 4 },

  sectionContainer: { paddingHorizontal: 20, marginBottom: 24 },
  actionCard: { padding: 24, borderRadius: 28 },
  actionTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  actionDesc: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginVertical: 10, lineHeight: 20 },
  actionBtn: { backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  actionBtnText: { color: '#4F46E5', fontWeight: '800', fontSize: 14 },

  cardContainer: { padding: 24, borderRadius: 28, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05 },
  cardTitle: { fontSize: 19, fontWeight: '800' },
  cardSub: { fontSize: 13, marginTop: 2 },
  innerTitle: { fontSize: 14, fontWeight: '700', marginBottom: 20, marginTop: 10 },
  
  miniActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  
  chartWrapper: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, paddingHorizontal: 5 },
  chartCol: { alignItems: 'center', width: '14%' },
  chartBarContainer: { height: 100, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  chartBar: { width: 16, borderRadius: 8 },
  chartLabel: { fontSize: 11, marginTop: 10, fontWeight: '700' },

  sectionHeaderExpanded: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  listItem: { flexDirection: 'row', padding: 20, borderRadius: 24, marginBottom: 12, alignItems: 'center', elevation: 2 },
  listName: { fontSize: 16, fontWeight: '700' },
  listSub: { fontSize: 13, marginTop: 4 },
  listStatus: { fontSize: 14, fontWeight: '700' },

  reportItem: { flexDirection: 'row', padding: 20, borderRadius: 24, marginBottom: 12, borderLeftWidth: 6, alignItems: 'center', elevation: 2 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: '800' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 28, minHeight: 420 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 24, fontWeight: '800' },
  input: { borderWidth: 1.5, borderRadius: 18, padding: 18, fontSize: 16, marginBottom: 24 },
  linkBox: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.04)', padding: 18, borderRadius: 18, alignItems: 'center', gap: 12, marginBottom: 24 },
  linkText: { flex: 1, fontSize: 13, fontWeight: '500' },
  submitBtn: { padding: 18, borderRadius: 20, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: '800', fontSize: 17 }
});