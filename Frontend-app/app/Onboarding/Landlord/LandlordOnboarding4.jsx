// app/Onboarding/Landlord/LandlordOnboarding4.jsx
import React, { useMemo, useState } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { useTheme } from "../../../contexts/ThemeContext";
import { registerLandlord, setAuthTokens, loginRequest } from "../../lib/api";

export default function LandlordOnboarding4() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const [submitting, setSubmitting] = useState(false);

  const styles = useMemo(() => createStyles(colors), [colors]);


  const handleConfirm = async () => {
    try {
      setSubmitting(true);

      // Build payload matching Django serializer EXACTLY
      const payload = {
        name: params.name || "",
        username: params.username || "",
        gender: params.gender || "",
        role: "landlord", // MUST be 'landlord'
        email: params.email || "",
        phone: params.phone || "",
        password: params.password || "",
        password2: params.password2 || "",
        business_name: params.businessName || "",
        business_type: params.businessType || "",
      };

      // Add identification number based on idType
      if (params.idType === "nrc" && params.nrc) {
        payload.nrc_number = params.nrc;
      } else if (params.idType === "passport" && params.passport) {
       // payload.passport_number = params.passport;
      }

      console.log("=== LANDLORD REGISTRATION PAYLOAD ===");
      console.log("Payload:", JSON.stringify(payload, null, 2));
      console.log("Profile image exists:", !!(params.profile_picture || params.profileImage));

     const resp = await registerLandlord(
             payload,
             params.profile_picture || null
           );

      console.log("Registration response:", resp.data);

      // If backend returns tokens, store them
      if (resp?.data?.access && resp?.data?.refresh) {
        await setAuthTokens({ access: resp.data.access, refresh: resp.data.refresh });
      } else if (params.username && params.password) {
        // Otherwise attempt login
        await loginRequest(params.username, params.password);
      }

      // Navigate to congratulations screen
      router.push({
        pathname: "/Onboarding/Landlord/LandlordOnboardingCongrats",
        params: {
          username: params.username,
          name: params.name,
        }
      });
    } catch (err) {
      console.error("=== LANDLORD REGISTRATION ERROR ===");
      console.error("Full error:", err);
      console.error("Response data:", err.response?.data);
      console.error("Response status:", err.response?.status);
      
      let errorMessage = "Registration failed. Please check your information.";
      if (err.response?.data) {
        if (typeof err.response.data === 'object') {
          errorMessage = Object.entries(err.response.data)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('\n');
        } else {
          errorMessage = err.response.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.page}>
      <HeaderBack onPress={() => router.back()} />
      <View style={styles.container}>
        <ProgressBar step={4} total={4} />
        <Text style={styles.header}>Review Your Information</Text>
        <Text style={styles.sub}>
          Please confirm that your information is correct. These details will be used in your landlord account.
        </Text>

        {(params.profile_picture || params.profileImage) ? (
          <View style={{ alignItems: "center", marginBottom: 16 }}>
            <Image source={{ uri: params.profile_picture || params.profileImage }} style={[styles.profileImage, { borderColor: colors.primary }]} />
            <Text style={{ color: colors.textMuted, marginTop: 4 }}>Profile Picture</Text>
          </View>
        ) : null}

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Personal Information</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding1", params: { ...params, fromReview: "true" } })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Full Name: {params.name || ""}</Text>
          {params.idType === "nrc" ? (
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>NRC Number: {params.nrc || ""}</Text>
          ) : (
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>Passport Number: {params.passport || ""}</Text>
          )}
          {params.dob && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Date of Birth: {params.dob || ""}</Text>}
          {params.phone && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Phone: {params.phone || ""}</Text>}
          {params.gender && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Gender: {params.gender.charAt(0).toUpperCase() + params.gender.slice(1)}</Text>}
          {(params.address || params.residence) && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Address: {params.address || params.residence}</Text>}
          {params.emergencyName && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Emergency Contact: {params.emergencyName}</Text>}
          {(params.emergencyCont || params.emergencyPhone) && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Emergency Phone: {params.emergencyCont || params.emergencyPhone}</Text>}
        </View>

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Business Information</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding2", params: { ...params, fromReview: "true" } })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Business Name: {params.businessName || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Email: {params.email || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Business Type: {params.businessType || ""}</Text>
        </View>

        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Account Details</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding3", params: { ...params, fromReview: "true" } })}>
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
            <Text style={styles.confirmText}>Confirm & Create Account</Text>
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