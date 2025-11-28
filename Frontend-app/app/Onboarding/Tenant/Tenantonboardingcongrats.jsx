// app/Congratulations.jsx
import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useRouter } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import Colors from "../../../constants/colors";
import { useTheme } from "../../../contexts/ThemeContext";

export default function Congratulations() {
  const router = useRouter();
  const theme = useTheme?.() || { colors: Colors };
  const colors = theme.colors || Colors;
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.page}>
      <HeaderBack onPress={() => router.replace("/Home")} close />
      <View style={styles.centeredContent}>
        <Text style={styles.title}>You're All Set!</Text>
        <Image source={require("../../../assets/congrats.png")} style={styles.image} />
        <Text style={styles.subtitle}>
          Your profile is ready. Start exploring hostels that match your preferences and apply with ease.
        </Text>
        <TouchableOpacity style={styles.cta} onPress={() => router.replace("/Search")}>
          <Text style={styles.ctaText}>Explore Hostels</Text>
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
    title: {
      fontSize: 22,
      fontWeight: "bold",
      textAlign: "center",
      marginBottom: 12,
      color: colors.textDark,
    },
    image: {
      width: 150,
      height: 150,
      borderRadius: 40,
      marginBottom: 16,
    },
    subtitle: {
      color: colors.textMuted,
      textAlign: "center",
      marginBottom: 18,
    },
    cta: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      paddingHorizontal: 48,
      borderRadius: 8,
      width: "100%",
      alignItems: "center",
      marginBottom: 12,
    },
    ctaText: {
      color: "#fff",
      fontWeight: "700",
    },
  });
}
