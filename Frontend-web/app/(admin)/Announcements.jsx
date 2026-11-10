// app/(admin)/Announcements.jsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import AdminBottomNav from "../../components/AdminBottomNav";
import { getAnnouncements, createAnnouncement } from "../../app/lib/api";

export default function Announcements() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await getAnnouncements();
      setAnnouncements(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderAnnouncementCard = ({ item }) => (
    <View style={[styles.announcementCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.announcementHeader}>
        <View style={styles.announcementInfo}>
          <Text style={[styles.announcementTitle, { color: colors.textDark }]}>
            {item.title}
          </Text>
          <Text style={[styles.announcementAuthor, { color: colors.textMuted }]}>
            By {item.author} • {item.hostelName}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.type === "urgent" ? "#ef444420" : colors.primary + "20" }]}>
          <Text style={[styles.statusText, { color: item.type === "urgent" ? "#ef4444" : colors.primary }]}>
            {item.type === "urgent" ? "URGENT" : "General"}
          </Text>
        </View>
      </View>

      <Text style={[styles.announcementContent, { color: colors.textMuted }]}>
        {item.content}
      </Text>

      <View style={styles.announcementFooter}>
        <View style={styles.dateRow}>
          <Ionicons name="time-outline" size={14} color={colors.textMuted} />
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {item.date}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.viewButton, { backgroundColor: colors.primary + "20" }]}
          onPress={() => {
            // View announcement details
          }}
        >
          <Text style={[styles.viewButtonText, { color: colors.primary }]}>
            View Details
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.textDark }]}>Announcements</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Communicate with tenants
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(admin)/NewAnnouncement")}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <Ionicons name="megaphone" size={24} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.textDark }]}>
            {announcements.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Total Announcements
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <Ionicons name="alert-circle" size={24} color="#ef4444" />
          <Text style={[styles.statValue, { color: colors.textDark }]}>
            {announcements.filter(a => a.type === "urgent").length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Urgent
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <FlatList
          data={announcements}
          keyExtractor={(item) => item.id}
          renderItem={renderAnnouncementCard}
          scrollEnabled={false}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="megaphone-outline" size={64} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                No announcements yet
              </Text>
              <TouchableOpacity
                style={[styles.emptyButton, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/(admin)/NewAnnouncement")}
              >
                <Text style={styles.emptyButtonText}>Create First Announcement</Text>
              </TouchableOpacity>
            </View>
          }
        />
      </ScrollView>

      <AdminBottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  title: { fontSize: 24, fontWeight: "700" },
  subtitle: { fontSize: 14, marginTop: 4 },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  statValue: { fontSize: 24, fontWeight: "700", marginVertical: 8 },
  statLabel: { fontSize: 12 },
  scrollView: { flex: 1 },
  listContainer: { padding: 16 },
  announcementCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  announcementHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  announcementInfo: { flex: 1 },
  announcementTitle: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  announcementAuthor: { fontSize: 12 },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontSize: 10, fontWeight: "700" },
  announcementContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  announcementFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  dateRow: { flexDirection: "row", alignItems: "center" },
  dateText: { fontSize: 12, marginLeft: 4 },
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  viewButtonText: { fontSize: 12, fontWeight: "600" },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: { fontSize: 16, marginVertical: 16 },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});