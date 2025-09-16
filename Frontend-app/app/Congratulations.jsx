// app/Congratulations.jsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import Colors from "../constants/colors";
import HeaderBack from "../components/HeaderBack";

export default function Congratulations() {
  const router = useRouter();
  return (
    <View style={styles.page}>
      <HeaderBack onPress={() => router.replace("/")} close iconSize={28} /> {/* Pass iconSize prop */}
      <View style={styles.container}>
        <Text style={styles.title}>You're All Set!</Text>

        <View style={styles.card}>
          <Image source={require("../assets/icon.png")} style={styles.image} />
        </View>

        <Text style={styles.subtitle}>Your profile is ready. Start exploring hostels that match your preferences and apply with ease.</Text>

        <TouchableOpacity style={styles.cta} onPress={() => router.replace("/")}>
          <Text style={styles.ctaText}>Explore Hostels</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 24, alignItems: "center", justifyContent: "center", flex: 1 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 20, color: Colors.textDark },
  card: { width: "80%", height: 220, backgroundColor: Colors.border, borderRadius: 8, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  image: { width: 120, height: 120, borderRadius: 8 },
  subtitle: { color: Colors.textMuted, textAlign: "center", marginBottom: 20 },
  cta: { backgroundColor: Colors.primary, paddingVertical: 14, paddingHorizontal: 36, borderRadius: 8 },
  ctaText: { color: "#fff", fontWeight: "700" }
});
