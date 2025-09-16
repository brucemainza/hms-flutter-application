// app/index.jsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import Colors from "../constants/colors";

export default function Welcome() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <View style={styles.imageBox} />
      <Text style={styles.title}>Find Your Perfect Hostel, Stress-Free</Text>
      <Text style={styles.subtitle}>
        Sign up to explore available hostels, compare options, and apply in just a few taps. Your next home away from home starts here.
      </Text>

      <TouchableOpacity style={styles.cta} onPress={() => router.push("/Onboarding1")}>
        <Text style={styles.ctaText}>Get Started</Text>
      </TouchableOpacity>
      <Text style={styles.login}>
        Already have an account?{" "}
        <Text style={styles.loginLink} onPress={() => router.push("/Login")}>
          Log in
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 24, alignItems: "center", justifyContent: "center" },
  imageBox: { width: 220, height: 140, backgroundColor: Colors.border, borderRadius: 8, marginBottom: 22 },
  title: { fontSize: 20, fontWeight: "700", textAlign: "center", marginBottom: 10, color: Colors.textDark },
  subtitle: { textAlign: "center", color: Colors.textMuted, marginBottom: 22 },
  cta: { backgroundColor: Colors.primary, paddingVertical: 14, paddingHorizontal: 48, borderRadius: 8, width: "100%", alignItems: "center", marginBottom: 12 },
  ctaText: { color: "#fff", fontWeight: "700" },
  login: { color: Colors.textMuted, marginTop: 8 },
  loginLink: { color: Colors.primary, }
});
