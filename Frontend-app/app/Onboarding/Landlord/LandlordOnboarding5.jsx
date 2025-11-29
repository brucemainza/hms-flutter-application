// app/Onboarding/Landlord/LandlordOnboarding5.jsx
import React, { useMemo } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { useTheme } from "../../../contexts/ThemeContext";

export default function LandlordOnboarding5() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <ScrollView style={styles.page}>
      <HeaderBack onPress={() => router.back()} />
      <View style={styles.container}>
        <ProgressBar step={4} total={5} />
        <Text style={styles.header}>Review Your Information</Text>
        <Text style={styles.sub}>
          Please confirm that your information is correct. These details will be used in your landlord account.
        </Text>

        {params.profileImage ? (
          <View style={{ alignItems: "center", marginBottom: 16 }}>
            <Image source={{ uri: params.profileImage }} style={[styles.profileImage, { borderColor: colors.primary }]} />
            <Text style={{ color: colors.textMuted, marginTop: 4 }}>Profile Picture</Text>
          </View>
        ) : null}

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Personal Information</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding2", params })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Full Name: {params.name || ""}</Text>
          {params.idType === "nrc" ? (
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>NRC Number: {params.nrc || ""}</Text>
          ) : (
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>Passport Number: {params.passport || ""}</Text>
          )}
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Date of Birth: {params.dob || ""}</Text>
          {params.phone && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Phone: {params.phone || ""}</Text>}
          {params.alternativePhone && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Alternative Phone: {params.alternativePhone || ""}</Text>}
          {params.gender && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Gender: {params.gender ? params.gender.charAt(0).toUpperCase() + params.gender.slice(1) : ""}</Text>}
        </View>

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Business Information</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding3", params })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Business Name: {params.businessName || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Address: {params.address || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Email: {params.email || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Business Type: {params.businessType || ""}</Text>
        </View>

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Login Information</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding4", params })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Username: {params.username || ""}</Text>
        </View>

        <TouchableOpacity 
          style={[styles.confirm, { backgroundColor: colors.primary }]} 
          onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboardingCongrats", params })}
        >
          <Text style={styles.confirmText}>Confirm & Create Account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    container: { padding: 20 },
    header: { fontSize: 20, fontWeight: "700", color: colors.textDark, marginTop: 6, marginBottom: 6, textAlign: "center" },
    sub: { color: colors.textMuted, marginBottom: 12, textAlign: "center" },
    confirm: {
      paddingVertical: 14,
      borderRadius: 8,
      alignItems: "center",
      marginTop: 18,
      marginBottom: 30,
    },
    confirmText: { color: "#fff", fontWeight: "700" },
    profileImage: {
      width: 80,
      height: 80,
      borderRadius: 40,
      borderWidth: 2,
    },
    infoSection: {
      marginBottom: 16,
      borderRadius: 8,
      padding: 12,
    },
    infoHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 6,
    },
    infoTitle: {
      fontWeight: "700",
      fontSize: 15,
    },
    infoLine: {
      fontSize: 14,
      marginBottom: 2,
    },
    editText: {
      fontWeight: "600",
      fontSize: 14,
    },
  });
}

