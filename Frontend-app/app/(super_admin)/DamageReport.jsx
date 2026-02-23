// app/(super_admin)/DamageReports.jsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Modal,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../../contexts/ThemeContext";

const { width } = Dimensions.get("window");

const INITIAL_REPORTS = [
  {
    id: "1",
    description: "Broken window in bedroom - glass cracked",
    priority: "high",
    status: "pending",
    images: [],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    location: "Master Bedroom",
    tenantName: "John Doe",
    tenantRoom: "204",
  },
  {
    id: "2",
    description: "Leaky bathroom faucet - dripping constantly",
    priority: "medium",
    status: "in-progress",
    images: [],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    inProgressAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    location: "Master Bathroom",
    landlordNotes: "Ordered replacement faucet, will install tomorrow",
    tenantName: "Jane Smith",
    tenantRoom: "105",
  },
  {
    id: "3",
    description: "Kitchen tiles broken near stove",
    priority: "low",
    status: "resolved",
    images: [],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    inProgressAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    location: "Kitchen",
    landlordNotes: "Tiles replaced successfully",
    tenantName: "Mike Johnson",
    tenantRoom: "301",
  },
];

export default function LandlordDamageReports() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reports, setReports] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [notesModalVisible, setNotesModalVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [notesText, setNotesText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const stored = await AsyncStorage.getItem("damageReports");
      if (stored) {
        const parsed = JSON.parse(stored);
        const converted = parsed.map((r) => ({
          ...r,
          createdAt: new Date(r.createdAt),
          inProgressAt: r.inProgressAt ? new Date(r.inProgressAt) : undefined,
          resolvedAt: r.resolvedAt ? new Date(r.resolvedAt) : undefined,
        }));
        setReports(converted);
      } else {
        setReports(INITIAL_REPORTS);
        await AsyncStorage.setItem("damageReports", JSON.stringify(INITIAL_REPORTS));
      }
    } catch (error) {
      console.error("Failed to load reports:", error);
      Alert.alert("Error", "Failed to load damage reports");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReports();
    setRefreshing(false);
  };

  const saveReports = async (newReports) => {
    try {
      await AsyncStorage.setItem("damageReports", JSON.stringify(newReports));
      setReports(newReports);
    } catch (error) {
      console.error("Failed to save reports:", error);
      Alert.alert("Error", "Failed to save changes");
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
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

  const getStatusConfig = (status) => {
    switch (status) {
      case "pending":
        return { color: "#f59e0b", label: "Pending", icon: "alert-circle" };
      case "in-progress":
        return { color: "#3b82f6", label: "In Progress", icon: "time" };
      case "resolved":
        return { color: "#10b981", label: "Resolved", icon: "checkmark-circle" };
      default:
        return { color: colors.textMuted, label: status, icon: "help-circle" };
    }
  };

  const markInProgress = (id) => {
    const updatedReports = reports.map((r) =>
      r.id === id ? { ...r, status: "in-progress", inProgressAt: new Date() } : r
    );
    saveReports(updatedReports);
  };

  const markResolved = (id) => {
    const updatedReports = reports.map((r) =>
      r.id === id ? { ...r, status: "resolved", resolvedAt: new Date() } : r
    );
    saveReports(updatedReports);
  };

  const openNotesModal = (report) => {
    setSelectedReport(report);
    setNotesText(report.landlordNotes || "");
    setNotesModalVisible(true);
  };

  const saveNotes = () => {
    if (selectedReport) {
      const updatedReports = reports.map((r) =>
        r.id === selectedReport.id ? { ...r, landlordNotes: notesText } : r
      );
      saveReports(updatedReports);
      setNotesModalVisible(false);
      setSelectedReport(null);
      setNotesText("");
    }
  };

  const confirmDelete = (id) => {
    Alert.alert(
      "Delete Report",
      "This action cannot be undone. The report will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: () => {
            const updatedReports = reports.filter((r) => r.id !== id);
            saveReports(updatedReports);
          },
          style: "destructive",
        },
      ]
    );
  };

  const filteredReports =
    activeFilter === "all" ? reports : reports.filter((r) => r.status === activeFilter);

  const stats = [
    { id: "all", label: "All", count: reports.length, color: colors.textDark },
    { id: "pending", label: "Pending", count: reports.filter((r) => r.status === "pending").length, color: "#f59e0b" },
    { id: "in-progress", label: "Working", count: reports.filter((r) => r.status === "in-progress").length, color: "#3b82f6" },
    { id: "resolved", label: "Done", count: reports.filter((r) => r.status === "resolved").length, color: "#10b981" },
  ];

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: colors.card }]}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textDark} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>Damage Reports</Text>
        </View>
      </View>

      {/* Modern Filter Pills */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
          style={styles.filterScrollView}
        >
          {stats.map((stat) => {
            const isActive = activeFilter === stat.id;
            return (
              <TouchableOpacity
                key={stat.id}
                style={[
                  styles.filterPill,
                  { backgroundColor: isActive ? colors.primary : colors.card },
                ]}
                onPress={() => setActiveFilter(stat.id)}
              >
                {!isActive && stat.id !== "all" && (
                  <View style={[styles.filterDot, { backgroundColor: stat.color }]} />
                )}
                <Text
                  style={[
                    styles.filterPillText,
                    { color: isActive ? "#fff" : colors.textMuted },
                  ]}
                >
                  {stat.label}
                </Text>
                <View
                  style={[
                    styles.filterBadge,
                    { backgroundColor: isActive ? "rgba(255,255,255,0.3)" : colors.background },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterBadgeText,
                      { color: isActive ? "#fff" : colors.textDark },
                    ]}
                  >
                    {stat.count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 40 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {filteredReports.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconBox, { backgroundColor: colors.primary + "10" }]}>
              <Ionicons name="shield-checkmark-outline" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.emptyStateTitle, { color: colors.textDark }]}>No Reports</Text>
            <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>
              {activeFilter === "all"
                ? "Everything looks good! No damage reports found."
                : `You don't have any ${activeFilter} reports right now.`}
            </Text>
          </View>
        ) : (
          filteredReports.map((report) => {
            const statusConfig = getStatusConfig(report.status);
            return (
              <View key={report.id} style={[styles.reportCard, { backgroundColor: colors.card }]}>
                {/* Header: Tenant Info & Badges */}
                <View style={styles.cardHeader}>
                  <View style={styles.tenantInfo}>
                    <View style={[styles.avatar, { backgroundColor: colors.textDark + "10" }]}>
                      <Text style={[styles.avatarText, { color: colors.textDark }]}>
                        {report.tenantName?.charAt(0) || "T"}
                      </Text>
                    </View>
                    <View>
                      <Text style={[styles.tenantName, { color: colors.textDark }]}>
                        {report.tenantName || "Unknown Tenant"}
                      </Text>
                      <Text style={[styles.tenantRoom, { color: colors.textMuted }]}>
                        Room {report.tenantRoom || "--"}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.badgesRow}>
                    <View style={[styles.badge, { backgroundColor: getPriorityColor(report.priority) + "15" }]}>
                      <Text style={[styles.badgeText, { color: getPriorityColor(report.priority) }]}>
                        {report.priority}
                      </Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: statusConfig.color + "15" }]}>
                      <Text style={[styles.badgeText, { color: statusConfig.color }]}>
                        {statusConfig.label}
                      </Text>
                    </View>
                    {report.categoryName && (
                      <View style={[styles.badge, { backgroundColor: colors.primary + "15" }]}>
                        <Ionicons name="construct-sharp" size={11} color={colors.primary} style={{ marginRight: 2 }} />
                        <Text style={[styles.badgeText, { color: colors.primary }]}>
                          {report.categoryName}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Body: Description & Location */}
                <View style={styles.cardBody}>
                  <Text style={[styles.reportDescription, { color: colors.textDark }]}>
                    {report.description}
                  </Text>
                  {report.location && (
                    <View style={styles.locationRow}>
                      <Ionicons name="location-outline" size={14} color={colors.textMuted} />
                      <Text style={[styles.locationText, { color: colors.textMuted }]}>
                        {report.location}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Modern Timeline */}
                <View style={[styles.timeline, { borderTopColor: colors.border + "50" }]}>
                  <View style={styles.timelineStep}>
                    <Text style={[styles.timelineDate, { color: colors.textDark }]}>{formatDate(report.createdAt)}</Text>
                    <Text style={[styles.timelineLabel, { color: colors.textMuted }]}>Reported</Text>
                  </View>
                  {report.inProgressAt && (
                    <>
                      <View style={[styles.timelineDivider, { backgroundColor: colors.border }]} />
                      <View style={styles.timelineStep}>
                        <Text style={[styles.timelineDate, { color: colors.textDark }]}>{formatDate(report.inProgressAt)}</Text>
                        <Text style={[styles.timelineLabel, { color: "#3b82f6" }]}>Started</Text>
                      </View>
                    </>
                  )}
                  {report.resolvedAt && (
                    <>
                      <View style={[styles.timelineDivider, { backgroundColor: colors.border }]} />
                      <View style={styles.timelineStep}>
                        <Text style={[styles.timelineDate, { color: colors.textDark }]}>{formatDate(report.resolvedAt)}</Text>
                        <Text style={[styles.timelineLabel, { color: "#10b981" }]}>Resolved</Text>
                      </View>
                    </>
                  )}
                </View>

                {/* Images */}
                {report.images && report.images.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imageScroll}>
                    {report.images.map((img, idx) => (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => {
                          setSelectedImage(img);
                          setImageModalVisible(true);
                        }}
                      >
                        <Image source={{ uri: img }} style={styles.reportImage} />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}

                {/* Notes Preview */}
                {report.landlordNotes && (
                  <TouchableOpacity
                    style={[styles.notesPreview, { backgroundColor: colors.background }]}
                    onPress={() => openNotesModal(report)}
                  >
                    <Ionicons name="document-text-outline" size={16} color={colors.textMuted} />
                    <Text style={[styles.notesText, { color: colors.textMuted }]} numberOfLines={2}>
                      {report.landlordNotes}
                    </Text>
                  </TouchableOpacity>
                )}

                {/* Action Buttons */}
                <View style={styles.cardFooter}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.background }]}
                    onPress={() => openNotesModal(report)}
                  >
                    <Ionicons name="pencil" size={16} color={colors.textDark} />
                    <Text style={[styles.actionBtnText, { color: colors.textDark }]}>Notes</Text>
                  </TouchableOpacity>

                  {report.status === "pending" && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: "#3b82f6" }]}
                      onPress={() => markInProgress(report.id)}
                    >
                      <Text style={[styles.actionBtnText, { color: "#fff" }]}>Start Fix</Text>
                    </TouchableOpacity>
                  )}

                  {report.status === "in-progress" && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: "#10b981" }]}
                      onPress={() => markResolved(report.id)}
                    >
                      <Text style={[styles.actionBtnText, { color: "#fff" }]}>Resolve</Text>
                    </TouchableOpacity>
                  )}

                  {report.status === "resolved" && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: "#ef444415" }]}
                      onPress={() => confirmDelete(report.id)}
                    >
                      <Text style={[styles.actionBtnText, { color: "#ef4444" }]}>Delete</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Image Preview Modal */}
      <Modal visible={imageModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.closeBtnOverlay} onPress={() => setImageModalVisible(false)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {selectedImage && <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />}
        </View>
      </Modal>

      {/* Notes Modal */}
      <Modal visible={notesModalVisible} transparent={true} animationType="slide">
        <View style={styles.bottomSheetOverlay}>
          <View style={[styles.bottomSheet, { backgroundColor: colors.card }]}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.textDark }]}>Internal Notes</Text>
              <TouchableOpacity onPress={() => setNotesModalVisible(false)} style={styles.sheetClose}>
                <Ionicons name="close" size={20} color={colors.textDark} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.sheetSubtitle, { color: colors.textMuted }]}>
              {selectedReport?.description}
            </Text>

            <TextInput
              style={[
                styles.sheetInput,
                { backgroundColor: colors.background, color: colors.textDark, borderColor: colors.border },
              ]}
              placeholder="Add timeline, repair costs, or notes..."
              placeholderTextColor={colors.textMuted}
              value={notesText}
              onChangeText={setNotesText}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.textDark }]} onPress={saveNotes}>
              <Text style={[styles.saveBtnText, { color: colors.card }]}>Save Notes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  filterScrollView: {
    flexGrow: 0,
    marginBottom: 16,
  },
  filterContainer: {
    paddingHorizontal: 16,
    gap: 10,
    flexDirection: "row",
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingLeft: 14,
    paddingRight: 8,
    borderRadius: 24,
    gap: 8,
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterPillText: {
    fontSize: 14,
    fontWeight: "600",
  },
  filterBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 16,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  reportCard: {
    borderRadius: 20,
    marginBottom: 16,
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  tenantInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
  },
  tenantName: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  tenantRoom: {
    fontSize: 13,
    fontWeight: "500",
  },
  badgesRow: {
    alignItems: "flex-end",
    gap: 6,
    flexDirection: "column",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardBody: {
    marginBottom: 16,
  },
  reportDescription: {
    fontSize: 16,
    fontWeight: "500",
    lineHeight: 22,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    fontSize: 13,
    fontWeight: "500",
  },
  timeline: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 16,
    marginBottom: 16,
  },
  timelineStep: {
    flex: 1,
  },
  timelineDate: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
  },
  timelineLabel: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  timelineDivider: {
    width: 16,
    height: 1,
    marginHorizontal: 8,
  },
  imageScroll: {
    gap: 12,
    marginBottom: 16,
  },
  reportImage: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },
  notesPreview: {
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  notesText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: "row",
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeBtnOverlay: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  fullImage: {
    width: width,
    height: width * 1.5,
  },
  bottomSheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  sheetClose: {
    padding: 4,
  },
  sheetSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  sheetInput: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    minHeight: 120,
    marginBottom: 24,
  },
  saveBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: "700",
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
});