/*
Overview:
- Super admin home/dashboard screen.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Entry point for admin navigation and overview widgets; routed via Expo Router.
*/

// app/(landlord)/Home.jsx
import React, { useState, useCallback, useEffect, useMemo } from "react";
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
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";
import { getMyHostelBlocks, getLandlordApplications, getLandlordDamageReports, getProfile, getNotificationCount } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

const { width } = Dimensions.get("window");

export default function LandlordHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedHostelForLink, setSelectedHostelForLink] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");

  // Data from backend
  const [hostels, setHostels] = useState([]);
  const [applications, setApplications] = useState([]);
  const [damageReports, setDamageReports] = useState([]);
  const [profileData, setProfileData] = useState(null);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [hostelRes, appsRes, dmgRes, profileRes, notifRes] = await Promise.all([
        getMyHostelBlocks().catch(() => ({ data: [] })),
        getLandlordApplications().catch(() => ({ data: [] })),
        getLandlordDamageReports().catch(() => ({ data: [] })),
        getProfile().catch(() => null),
        getNotificationCount().catch(() => ({ data: { unread_count: 0 } })),
      ]);
      setHostels(hostelRes?.data || []);
      setApplications(appsRes?.data || []);
      setDamageReports(dmgRes?.data?.results || dmgRes?.data || []);
      setProfileData(profileRes?.data || null);
      setNotificationCount(notifRes?.data?.unread_count || 0);
    } catch (e) {
      setError("Unable to load data. Please pull to refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derive simple metrics from applications
  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((a) => (a.status || "").toLowerCase() === "pending").length;
    const approved = applications.filter((a) => (a.status || "").toLowerCase() === "approved").length;
    const rejected = applications.filter((a) => (a.status || "").toLowerCase() === "rejected").length;
    return { total, pending, approved, rejected };
  }, [applications]);

  // Build last 6-month application counts for mini chart
  const chartData = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      months.push({ key, label: d.toLocaleString('default', { month: 'short' }), count: 0 });
    }

    applications.forEach((app) => {
      const created = app.created_at || app.createdAt || app.submitted_at || app.submittedAt;
      if (!created) return;
      const d = new Date(created);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const target = months.find((m) => m.key === key);
      if (target) target.count += 1;
    });

    const max = Math.max(1, ...months.map((m) => m.count));
    return months.map((m) => ({ month: m.label, amount: m.count, pct: m.count / max }));
  }, [applications]);

  const recentApplications = useMemo(() => applications.slice(0, 5), [applications]);
  const recentDamageReports = useMemo(() => damageReports.slice(0, 3), [damageReports]);

  const tenantDisplay = (app) => {
    const name = app?.tenant_name || app?.applicant_name || app?.applicant?.name || app?.user?.name || app?.user?.email || "Tenant";
    const hostel = app?.hostel_name || app?.hostel?.name || app?.hostel || "Hostel";
    const status = (app?.status || "").replace(/_/g, ' ') || "Pending";
    const submitted = app?.created_at || app?.createdAt || "";
    const contact = app?.tenant_email || app?.applicant_email || app?.applicant?.email || app?.user?.email || "";
    return { name, hostel, status, submitted, contact };
  };

  const getTenantStatusStyle = useCallback((statusRaw) => {
    const status = (statusRaw || "").toLowerCase();
    switch (status) {
      case "approved":
      case "accepted":
        return { text: "#10b981", bg: "#10b98120" };
      case "pending":
      case "offered":
        return { text: "#f59e0b", bg: "#f59e0b20" };
      case "rejected":
        return { text: "#ef4444", bg: "#ef444420" };
      case "paid":
        return { text: colors.primary, bg: colors.primary + "20" };
      default:
        return { text: colors.textMuted, bg: colors.border };
    }
  }, [colors]);

  const userDisplayName =
    profileData?.name ||
    profileData?.full_name ||
    user?.name ||
    user?.full_name ||
    user?.email ||
    "Landlord";
  const profilePictureUri = profileData?.profile_picture || user?.profile_picture;
  const userInitials = userDisplayName
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER */}
      <View style={[styles.header, { paddingTop: insets.top + 15 }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>{getGreeting()},</Text>
          <Text style={[styles.userName, { color: colors.textDark }]}>{userDisplayName}</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={[styles.notificationButton, { backgroundColor: colors.card }]} onPress={() => router.push("/(super_admin)/Notifications")}>
            <Ionicons name="notifications-sharp" size={24} color={colors.primary} />
            {notificationCount > 0 && (
              <View style={[styles.redDot, { borderColor: colors.background }]}>
                <Text style={styles.notifCountText}>{notificationCount > 9 ? '9+' : notificationCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={[styles.profileButton, { backgroundColor: colors.card }]} onPress={() => router.push("/(super_admin)/Profile")}>
            {profilePictureUri ? (
              <Image source={{ uri: profilePictureUri }} style={styles.profileImage} />
            ) : (
              <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.profileInitial}>{userInitials}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130 }}>
        {loading && (
          <Text style={{ color: colors.textMuted, textAlign: 'center', marginVertical: 12 }}>Loading...</Text>
        )}
        {error ? (
          <Text style={{ color: '#ef4444', textAlign: 'center', marginVertical: 8 }}>{error}</Text>
        ) : null}
        
        {/* STATS GRID - Expanded padding and border radius */}
        <View style={styles.grid}>
          <StatCard label="Applications" value={String(stats.total)} icon="cash-sharp" color={colors.primary} sub="Total received" />
          <StatCard label="Pending" value={String(stats.pending)} icon="time-sharp" color="#f59e0b" sub="Awaiting review" />
          <StatCard label="Approved" value={String(stats.approved)} icon="checkmark-done-sharp" color="#10b981" sub="Accepted" />
          <StatCard label="Hostels" value={String(hostels.length)} icon="business-sharp" color="#3b82f6" sub="Managed" />
        </View>

        {/* ONBOARDING ACTION - Full Bleed Card */}
        <View style={styles.sectionContainer}>
          <LinearGradient colors={["#4F46E5", "#7C3AED"]} style={styles.actionCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Text style={styles.actionTitle}>Onboard Existing Tenants</Text>
            <Text style={styles.actionDesc}>Generate registration links for your tenants to create accounts instantly.</Text>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setModalOpen(true)}>
              <Ionicons name="add-circle" size={22} color="#4F46E5" />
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
                onPress={() => router.push("/(super_admin)/Analytics")}
              >
                <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>Detailed View</Text>
                <Ionicons name="arrow-forward-circle" size={18} color={colors.primary} />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.innerTitle, { color: colors.textDark }]}>Applications (last 6 months)</Text>
            <View style={styles.chartWrapper}>
              {chartData.map((data, idx) => (
                <View key={idx} style={styles.chartCol}>
                  <View style={styles.chartBarContainer}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: Math.max(6, data.pct * 100),
                          backgroundColor: idx === chartData.length - 1 ? colors.primary : colors.primary + "40",
                        },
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
            <TouchableOpacity onPress={() => router.push("/(super_admin)/Applications")}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>View All</Text>
            </TouchableOpacity>
          </View>
          {recentApplications.length === 0 && (
            <Text style={[styles.listSub, { color: colors.textMuted, paddingHorizontal: 4 }]}>No applications yet.</Text>
          )}
          {recentApplications.map((app, i) => {
            const t = tenantDisplay(app);
            const statusStyle = getTenantStatusStyle(app.status);
            return (
              <View key={i} style={[styles.listItem, { backgroundColor: colors.card }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.listName, { color: colors.textDark }]}>{t.name}</Text>
                  <Text style={[styles.listSub, { color: colors.textMuted }]}>{t.hostel}</Text>
                  {t.contact ? (
                    <Text style={[styles.listContact, { color: colors.textMuted }]}>{t.contact}</Text>
                  ) : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.listStatusPill, { color: statusStyle.text, backgroundColor: statusStyle.bg }]}>{t.status}</Text>
                  {t.submitted ? (
                    <Text style={[styles.listSub, { color: colors.textMuted }]}>{new Date(t.submitted).toDateString()}</Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>

        {/* DAMAGE REPORTS (none from backend) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderExpanded}>
            <View>
              <Text style={[styles.cardTitle, { color: colors.textDark }]}>Recent Damage Reports</Text>
            </View>
            <TouchableOpacity onPress={() => router.push("/(super_admin)/DamageReport")}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 14 }}>View All</Text>
            </TouchableOpacity>
          </View>
          {recentDamageReports.length === 0 ? (
            <Text style={[styles.listSub, { color: colors.textMuted, paddingHorizontal: 4 }]}>No damage reports available.</Text>
          ) : (
            recentDamageReports.map((report, i) => {
              const status = (report.status || "").replace(/_/g, " ") || "pending";
              const statusColor = status.toLowerCase().includes("resolved")
                ? "#10b981"
                : status.toLowerCase().includes("progress")
                  ? "#3b82f6"
                  : "#f59e0b";
              const createdAt = report.created_at ? new Date(report.created_at) : null;

              return (
                <View key={report.id || i} style={[styles.listItem, { backgroundColor: colors.card }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.listName, { color: colors.textDark }]} numberOfLines={1}>
                      {report.location || "Damage report"}
                    </Text>
                    <Text style={[styles.listSub, { color: colors.textMuted }]} numberOfLines={1}>
                      {report.description || "No description"}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.listStatusPill, { color: statusColor, backgroundColor: `${statusColor}20` }]}>
                      {status}
                    </Text>
                    {createdAt ? (
                      <Text style={[styles.listSub, { color: colors.textMuted }]}>{createdAt.toDateString()}</Text>
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* MODAL */}
      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textDark }]}>Generate Link</Text>
              <TouchableOpacity onPress={() => { setModalOpen(false); setGeneratedLink(""); }}>
                <Ionicons name="close-circle" size={28} color={colors.primary} />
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
      <View style={styles.statTop}><Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text><Ionicons name={icon} size={20} color={color} /></View>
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
  profileImage: { width: '100%', height: '100%' },
  redDot: { position: 'absolute', top: 10, right: 10, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: '#ef4444', borderWidth: 2, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  notifCountText: { color: '#fff', fontSize: 10, fontWeight: '800', lineHeight: 12 },
  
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
  listContact: { fontSize: 12, marginTop: 2 },
  listStatus: { fontSize: 14, fontWeight: '700' },
  listStatusPill: { fontSize: 13, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, overflow: 'hidden', minWidth: 90, textAlign: 'center', textTransform: 'capitalize' },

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