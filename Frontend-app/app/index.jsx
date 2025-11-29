// app/index.jsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

export default function Welcome() {
  const router = useRouter();
  const { isDarkMode, toggleTheme, colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Dark Mode Toggle */}
      <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
        <Ionicons 
          name={isDarkMode ? "sunny" : "moon"} 
          size={24} 
          color={colors.textDark} 
        />
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <Image 
          source={require("../assets/icon.png")} 
          style={styles.logo} 
          resizeMode="contain"
        />
      </View>
      <Text style={[styles.title, { color: colors.textDark }]}>
        Find Your Perfect Hostel, Stress-Free
      </Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Sign up to explore available hostels, compare options, and apply in just a few taps. Your next home away from home starts here.
      </Text>

      <TouchableOpacity 
        style={[styles.cta, { backgroundColor: colors.primary }]} 
        onPress={() => router.push("/Usertype")}
      >
        <Text style={styles.ctaText}>Get Started</Text>
      </TouchableOpacity>
      <Text style={[styles.login, { color: colors.textMuted }]}>
        Already have an account?{" "}
        <Text 
          style={[styles.loginLink, { color: colors.primary }]} 
          onPress={() => router.push("/Login")}
        >
          Log in
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 24, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  themeToggle: {
    position: "absolute",
    top: 50,
    right: 24,
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  logoContainer: {
    width: 220,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: { 
    fontSize: 20, 
    fontWeight: "700", 
    textAlign: "center", 
    marginBottom: 10 
  },
  subtitle: { 
    textAlign: "center", 
    marginBottom: 22,
    lineHeight: 20 
  },
  cta: { 
    paddingVertical: 14, 
    paddingHorizontal: 48, 
    borderRadius: 8, 
    width: "100%", 
    alignItems: "center", 
    marginBottom: 12 
  },
  ctaText: { 
    color: "#fff", 
    fontWeight: "700" 
  },
  login: { 
    marginTop: 8 
  },
  loginLink: { 
    fontWeight: "600" 
  }
});
