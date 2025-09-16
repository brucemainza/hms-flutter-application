import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, usePathname } from "expo-router";
import Colors from "../constants/colors";

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const tabs = [
    { name: "Home", path: "/search" },
    { name: "Applications", path: "/applications" },
    { name: "Profile", path: "/profile" },
  ];

  return (
    <View style={styles.navbar}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.name}
          onPress={() => router.push(tab.path)}
          style={[
            styles.tab,
            pathname === tab.path && styles.activeTab,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              pathname === tab.path && styles.activeText,
            ]}
          >
            {tab.name}
          </Text>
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
    borderColor: Colors.muted,
    paddingVertical: 12,
    backgroundColor: "#fff",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  tab: { alignItems: "center" },
  tabText: { fontSize: 14, color: Colors.muted },
  activeTab: {},
  activeText: { color: Colors.primary, fontWeight: "bold" },
});
