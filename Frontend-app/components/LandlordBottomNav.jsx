// components/LandlordBottomNav.jsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../contexts/ThemeContext";

export default function LandlordBottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const tabs = [
    { name: "Home", path: "/(super_admin)/Home", icon: "home-outline" },
    { name: "Hostels", path: "/(super_admin)/Hostels", icon: "business-outline" },
    { name: "Applications", path: "/(super_admin)/Applications", icon: "checkmark-circle-outline" },
    { name: "Payments", path: "/(super_admin)/Payments", icon: "card-outline" },
    { name: "Profile", path: "/(super_admin)/Profile", icon: "person-outline" },
  ];

  const isActive = (tabPath) => {
    const normalizedPathname = pathname.replace(/\/$/, "");
    const normalizedTabPath = tabPath.replace(/\/$/, "");
    return (
      normalizedPathname === normalizedTabPath ||
      normalizedPathname === normalizedTabPath + "/"
    );
  };

  return (
    <View
      style={[
        styles.navbar,
        {
          paddingBottom: insets.bottom + 8,
          backgroundColor: colors.background,
          borderColor: colors.border,
        },
      ]}
    >
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.name}
          onPress={() => router.push(tab.path)}
          style={styles.tab}
        >
          {/* ★ ACTIVE BLUE BUBBLE WRAPPER (same as tenant) */}
          <View
            style={[
              styles.iconWrapper,
              isActive(tab.path) && {
                backgroundColor: colors.primary + "20",
                borderRadius: 25,
                padding: 10,
              },
            ]}
          >
            <Ionicons
              name={tab.icon}
              size={24}
              color={isActive(tab.path) ? colors.primary : colors.textMuted}
            />
          </View>

          <Text
            style={[
              styles.tabText,
              {
                color: isActive(tab.path) ? colors.primary : colors.textMuted,
              },
              isActive(tab.path) && styles.activeText,
            ]}
          >
            {tab.name}
          </Text>

          {/* The underline indicator can stay */}
          {isActive(tab.path) && (
            <View
              style={[
                styles.activeIndicator,
                { backgroundColor: colors.primary },
              ]}
            />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    paddingVertical: 8,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  tab: {
    alignItems: "center",
    flex: 1,
    paddingVertical: 4,
  },
  iconWrapper: {
    padding: 6,
    borderRadius: 20,
    marginBottom: 2,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "400",
  },
  activeText: {
    fontWeight: "500",
  },
  activeIndicator: {
    position: "absolute",
    bottom: -8,
    left: "50%",
    marginLeft: -15,
    width: 30,
    height: 2,
    borderRadius: 1,
  },
});
