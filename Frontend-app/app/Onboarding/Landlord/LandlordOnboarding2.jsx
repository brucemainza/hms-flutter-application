// app/Onboarding/Landlord/LandlordOnboarding3.jsx
import React, { useMemo, useState } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { MaterialIcons } from "@expo/vector-icons";
import { useTheme } from "../../../contexts/ThemeContext";

export default function LandlordOnboarding3() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const [email, setEmail] = useState(params.email || "");
  const [businessName, setBusinessName] = useState(params.businessName || "");
  const [businessType, setBusinessType] = useState(params.businessType || "");
  const [showBusinessTypeDropdown, setShowBusinessTypeDropdown] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [businessNameError, setBusinessNameError] = useState("");

  const businessTypes = [
    "Private individual",
    "Company",
  ];

  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleEmailChange = (text) => {
    setEmail(text);
    setEmailError(text && !/^\S+@\S+\.\S+$/.test(text.trim()) ? "Invalid email format" : "");
  };

  const handleBusinessNameChange = (text) => {
    setBusinessName(text);
    setBusinessNameError(text && text.trim() === "" ? "Business name is required" : "");
  };

  const isFormValid = () => {
    const emailValid = email && /^\S+@\S+\.\S+$/.test(email.trim());
    const businessNameValid = businessName && businessName.trim() !== "";
    return emailValid && businessNameValid && businessType;
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={2} total={4} />
          <Text style={styles.header}>Contact & Business Info</Text>
          <Text style={styles.sub}>Establish your business identity for invoices, receipts, and future scaling.</Text>

          <Text style={styles.fieldLabel}>Email Address</Text>
          <TextInput
            style={[styles.input, emailError && { borderColor: "#ef4444" }]}
            placeholder="Email Address"
            placeholderTextColor={colors.placeholder}
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

          <Text style={styles.fieldLabel}>Business or Hostel Brand Name</Text>
          <TextInput
            style={[styles.input, businessNameError && { borderColor: "#ef4444" }]}
            placeholder="e.g. Individual Hostel Owner"
            placeholderTextColor={colors.placeholder}
            value={businessName}
            onChangeText={handleBusinessNameChange}
          />
          {businessNameError ? <Text style={styles.errorText}>{businessNameError}</Text> : null}
          <Text style={[styles.helpText, { color: colors.textMuted }]}>
            If you don't have a company, enter "Individual Hostel Owner"
          </Text>

          <Text style={styles.fieldLabel}>Business Type</Text>
          <TouchableOpacity
            style={[styles.input, styles.inputWithIcon, !businessType && { borderColor: "#ef4444" }]}
            onPress={() => setShowBusinessTypeDropdown((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Text style={{ color: businessType ? colors.textDark : colors.textMuted }}>{businessType || "Select Business Type"}</Text>
            <MaterialIcons name="arrow-drop-down" size={26} color={colors.textMuted} />
          </TouchableOpacity>

          {showBusinessTypeDropdown && (
            <View style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {businessTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => {
                    setBusinessType(type);
                    setShowBusinessTypeDropdown(false);
                  }}
                >
                  <Text style={[styles.dropdownItem, { color: colors.textDark }]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={[styles.next, { backgroundColor: isFormValid() ? colors.primary : colors.border, opacity: isFormValid() ? 1 : 0.6 }]}
            onPress={() => {
              if (!isFormValid()) return;
              const nextParams = {
                ...params,
                email,
                businessName,
                businessType,
              };
              // If coming from review, go back to review; otherwise continue to next step
              if (params.fromReview === "true") {
                router.replace({ pathname: "/Onboarding/Landlord/LandlordOnboarding4", params: nextParams });
              } else {
                router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding3", params: nextParams });
              }
            }}
            disabled={!isFormValid()}
          >
            <Text style={styles.nextText}>{params.fromReview === "true" ? "Save & Return to Review" : "Next"}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    container: { padding: 20 },
    header: { fontSize: 20, fontWeight: "700", color: colors.textDark, marginTop: 6, marginBottom: 6, textAlign: "center" },
    sub: { color: colors.textMuted, marginBottom: 12, textAlign: "center" },
    fieldLabel: { fontSize: 14, fontWeight: "600", color: colors.textDark, marginBottom: 4, marginLeft: 2, marginTop: 10 },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 6, padding: 12, fontSize: 14, backgroundColor: colors.inputBackground, color: colors.textDark, marginBottom: 6 },
    inputWithIcon: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    dropdown: { borderWidth: 1, borderRadius: 6, zIndex: 10, elevation: 3, marginTop: -6, marginBottom: 12 },
    dropdownItem: { padding: 15, fontSize: 14 },
    helpText: { fontSize: 12, marginLeft: 4, marginTop: -4, marginBottom: 6 },
    errorText: { color: "#ef4444", fontSize: 12, marginLeft: 4, marginTop: -4, marginBottom: 6 },
    next: { paddingVertical: 14, borderRadius: 8, alignItems: "center", marginTop: 18, marginBottom: 30 },
    nextText: { color: "#fff", fontWeight: "700" },
  });
}

