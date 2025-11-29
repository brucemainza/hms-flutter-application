// app/Onboarding/Landlord/LandlordOnboardingCongrats.jsx
import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useRouter } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import { useTheme } from "../../../contexts/ThemeContext";

export default function LandlordOnboardingCongrats() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.page}>
      <HeaderBack onPress={() => router.replace("/Login")} close />
      <View style={styles.centeredContent}>
        <Text style={[styles.emoji, { color: colors.primary }]}>🎉</Text>
        <Text style={[styles.title, { color: colors.textDark }]}>Welcome, Landlord!</Text>
        <Image source={require("../../../assets/congrats.png")} style={styles.image} />
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Your account has been successfully created.
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted, marginTop: 8 }]}>
          Log in to start managing your hostels.
        </Text>
        <TouchableOpacity 
          style={[styles.ctaButton, { backgroundColor: colors.primary }]} 
          onPress={() => router.replace("/Login")}
        >
          <Text style={styles.ctaText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: colors.background,
    },
    centeredContent: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },
    emoji: {
      fontSize: 64,
      marginBottom: 16,
    },
    title: {
      fontSize: 28,
      fontWeight: "700",
      textAlign: "center",
      marginBottom: 16,
    },
    image: {
      width: 150,
      height: 150,
      borderRadius: 40,
      marginBottom: 24,
    },
    subtitle: {
      fontSize: 16,
      textAlign: "center",
      marginBottom: 8,
      lineHeight: 24,
      paddingHorizontal: 16,
    },
    ctaButton: {
      paddingVertical: 16,
      paddingHorizontal: 48,
      borderRadius: 8,
      width: "100%",
      alignItems: "center",
      marginTop: 24,
    },
    ctaText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },
  });
}

