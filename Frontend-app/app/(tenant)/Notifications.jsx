import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import BottomNav from "../../components/BottomNav";
import { getProfile } from "../lib/api";

const FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Payment", value: "payment" },
  { label: "Maintenance", value: "maintenance" },
  { label: "Service", value: "service" },
  { label: "Events", value: "event" },
  { label: "Security", value: "security" },
];

export default function Notifications() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [notifications, setNotifications] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");
      // TODO: Replace with actual backend API call
      // Example: const res = await fetchTenantNotifications();
      // setNotifications(res.data || []);
      
      // For now, showing empty state until backend is connected
      setNotifications([]);
    } catch (err) {
      setError("Failed to load notifications");
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadNotifications();
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const filteredNotifications =
    selectedFilter === "all"
      ? notifications
      : notifications.filter((n) => n.type === selectedFilter);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const renderFilterButton = (filter) => {
    const isSelected = selectedFilter === filter.value;
    return (
      <TouchableOpacity
        key={filter.value}
        onPress={() => setSelectedFilter(filter.value)}
        style={[
          styles.filterButton,
          {
            backgroundColor: isSelected ? colors.primary : colors.card,
          },
        ]}
      >
        <Text
          style={[
            styles.filterButtonText,
            {
              color: isSelected ? "#fff" : colors.textDark,
            },
          ]}
        >
          {filter.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderNotificationCard = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => markAsRead(item.id)}
      style={[
        styles.notificationCard,
        {
          backgroundColor: colors.card,
          borderLeftColor: item.color,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconBox, { backgroundColor: item.color + "15" }]}>
          <Ionicons name={item.icon} size={20} color={item.color} />
        </View>
        <View style={styles.cardTitleSection}>
          <Text style={[styles.cardTitle, { color: colors.textDark }]}>
            {item.title}
          </Text>
          <Text style={[styles.cardTime, { color: colors.textMuted }]}>
            {item.time}
          </Text>
        </View>
        {!item.read && (
          <View style={[styles.badge, { backgroundColor: item.color }]} />
        )}
      </View>

      <Text
        style={[styles.cardMessage, { color: colors.textDark }]}
        numberOfLines={2}
      >
        {item.message}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.badgesRow}>
          {item.priority === "high" && (
            <View style={[styles.priorityBadge, { backgroundColor: "#ef444415" }]}>
              <Text style={styles.priorityText}>URGENT</Text>
            </View>
          )}
          {item.priority === "medium" && (
            <View style={[styles.priorityBadge, { backgroundColor: "#f5a50b15" }]}>
              <Text style={[styles.priorityText, { color: "#f5a50b" }]}>
                SOON
              </Text>
            </View>
          )}
        </View>
        <View style={styles.actionRow}>
          {item.actionText && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: item.color + "20" }]}
              onPress={() => markAsRead(item.id)}
            >
              <Text style={[styles.actionBtnText, { color: item.color }]}>
                {item.actionText}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => deleteNotification(item.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 20, paddingBottom: 16 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color={colors.textDark} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>
            Notifications
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
            {unreadCount} unread
          </Text>
        </View>
        {notifications.length > 0 && (
          <TouchableOpacity onPress={clearAll}>
            <Ionicons name="trash-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Buttons */}
      {notifications.length > 0 && (
        <View style={styles.filterContainer}>
          {FILTER_OPTIONS.map((filter) => renderFilterButton(filter))}
        </View>
      )}

      {/* Content */}
      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.emptyContent}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.primary} />
          <Text style={[styles.emptyTitle, { color: colors.textDark }]}>
            Error Loading Notifications
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            {error}
          </Text>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.emptyContent}>
          <LinearGradient
            colors={[colors.primary + "20", colors.primary + "05"]}
            style={styles.emptyIcon}
          >
            <Ionicons
              name="notifications-off-outline"
              size={48}
              color={colors.primary}
            />
          </LinearGradient>
          <Text style={[styles.emptyTitle, { color: colors.textDark }]}>
            All Caught Up!
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            No notifications at this time
          </Text>
        </View>
      ) : filteredNotifications.length === 0 ? (
        <View style={styles.emptyContent}>
          <Ionicons name="filter-outline" size={40} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textDark }]}>
            No {selectedFilter} notifications
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            Try a different filter
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          renderItem={renderNotificationCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        />
      )}

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  notificationCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitleSection: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  cardTime: {
    fontSize: 11,
    marginTop: 2,
  },
  badge: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardMessage: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  cardFooter: {
    gap: 8,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#ef4444",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actionBtn: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
});
