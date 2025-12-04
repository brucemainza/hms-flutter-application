// app/Onboarding5.jsx
import React, { useMemo, useState } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { useTheme } from "../../../contexts/ThemeContext";
import { registerTenant, setAuthTokens, loginRequest } from "../../lib/api";

export default function Tenantonboarding5() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const [submitting, setSubmitting] = useState(false);

  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleConfirm = async () => {
    try {
      setSubmitting(true);

      // Build complete registration payload
      const payload = {
        username: params.username,
        email: params.email,
        password: params.password,
        name: params.name,
        id_type: params.idType, // "nrc" or "passport"
        nrc_number: params.idType === "nrc" ? params.nrc : undefined,
        passport_number: params.idType === "passport" ? params.passport : undefined,
        dob: params.dob,
        gender: params.gender || undefined,
        phone: params.phone,
        alternative_phone: params.alternativePhone || undefined,
        residence: params.residence,
        emergency_contact_name: params.emergencyName,
        emergency_contact_phone: params.emergencyPhone,
        institution: params.institution,
        program: params.program,
      };

      // Call registerTenant with profile image and student ID
      const resp = await registerTenant(
        payload,
        params.profileImage || null,
        params.studentIdImage || null
      );

      // If backend returns tokens, store them
      if (resp?.data?.access && resp?.data?.refresh) {
        await setAuthTokens({ access: resp.data.access, refresh: resp.data.refresh });
      } else if (params.username && params.password) {
        // Otherwise attempt login
        await loginRequest(params.username, params.password);
      }

      router.push("/Onboarding/Tenant/Tenantonboardingcongrats");
    } catch (err) {
      console.error(err);
      Alert.alert("Registration failed", err.response?.data?.detail || "Check network/backend or required fields.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.page}>
      <HeaderBack onPress={() => router.back()} />
      <View style={styles.container}>
        <ProgressBar step={5} total={5} />
        <Text style={styles.header}>Review Your Details</Text>
        <Text style={styles.sub}>
          Please confirm that your information is correct. These details will be used in your hostel application.
        </Text>

        {params.profileImage ? (
          <View style={{ alignItems: "center", marginBottom: 16 }}>
            <Image source={{ uri: params.profileImage }} style={[styles.profileImage, { borderColor: colors.primary }]} />
            <Text style={{ color: colors.textMuted, marginTop: 4 }}>Profile Picture</Text>
          </View>
        ) : null}

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Personal Details</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Tenant/Tenantonboarding1", params })}>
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
          {params.gender && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Gender: {params.gender.charAt(0).toUpperCase() + params.gender.slice(1)}</Text>}
        </View>

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Contact Details</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Tenant/Tenantonboarding2", params })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Email: {params.email || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Phone Number: {params.phone || ""}</Text>
          {params.alternativePhone && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Alternative Phone: {params.alternativePhone}</Text>}
          {params.residence && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Residential Address: {params.residence}</Text>}
          {params.emergencyName && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Emergency Contact Name: {params.emergencyName}</Text>}
          {params.emergencyPhone && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Emergency Contact Phone: {params.emergencyPhone}</Text>}
        </View>

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Student Details</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Tenant/Tenantonboarding3", params })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          {params.institution && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Institution: {params.institution}</Text>}
          {params.program && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Program of Study: {params.program}</Text>}
        </View>

        {params.studentIdImage ? (
          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Image source={{ uri: params.studentIdImage }} style={[styles.studentIdImage, { borderColor: colors.primary }]} />
            <Text style={{ color: colors.textMuted, marginTop: 4 }}>Student ID</Text>
          </View>
        ) : null}

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Account Details</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Tenant/Tenantonboarding4", params })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Username: {params.username || ""}</Text>
        </View>

        <TouchableOpacity
          style={[styles.confirm, { backgroundColor: colors.primary }]}
          onPress={handleConfirm}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.confirmText}>Confirm & Register</Text>
          )}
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
    confirm: { paddingVertical: 14, borderRadius: 8, alignItems: "center", marginTop: 18, marginBottom: 30 },
    confirmText: { color: "#fff", fontWeight: "700" },
    profileImage: { width: 80, height: 80, borderRadius: 40, borderWidth: 2 },
    studentIdImage: { width: 120, height: 90, borderRadius: 8, borderWidth: 2 },
    infoSection: { marginBottom: 16, borderRadius: 8, padding: 12 },
    infoHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
    infoTitle: { fontWeight: "700", fontSize: 15 },
    infoLine: { fontSize: 14, marginBottom: 2 },
    editText: { fontWeight: "600", fontSize: 14 },
  });
}
