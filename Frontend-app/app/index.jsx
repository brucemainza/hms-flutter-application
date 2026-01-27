// app/index.jsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

// Overview:
// - This is the app's welcome/landing screen.
// - It reads theme state from `ThemeContext` to support light/dark mode
//   and provides a toggle in the top-right.
// - Navigation is handled via `expo-router`:
//   • "Get Started" → Onboarding flow for registration
//   • "Log in" → Auth screen for existing users
// - UI includes app logo, title/subtitle, and primary CTA.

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
          source={require("../assets/logo.png")} 
          style={styles.logo} 
          resizeMode="contain"
        />
      </View>
      <Text style={[styles.title, { color: colors.textDark }]}>
        Welcome to the Hostel Management System!
      </Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Whether you're a tenant looking for a hostel or a landlord managing one, we've got you covered.
      </Text>

      {/* Primary CTA: navigates to onboarding/registration */}
      <TouchableOpacity 
        style={[styles.cta, { backgroundColor: colors.primary }]} 
        onPress={() => router.push("/Onboarding (Registration)/UserRegistrationType")}
      >
        <Text style={styles.ctaText}>Get Started</Text>
      </TouchableOpacity>
      {/* Secondary link: navigates to login for existing users */}
      <Text style={[styles.login, { color: colors.textMuted }]}>
        Already have an account?{" "}
        <Text 
          style={[styles.loginLink, { color: colors.primary }]} 
          onPress={() => router.push("/(auth)/Login")}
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
    width: 320,
    height: 240,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  logo: {
    width: 320,
    height: 240,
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
