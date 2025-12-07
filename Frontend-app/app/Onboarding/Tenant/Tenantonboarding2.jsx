// app/Onboarding2.jsx
import React, { useMemo, useState } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { useTheme } from "../../../contexts/ThemeContext";

export default function Onboarding2() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const [email, setEmail] = useState(params.email || "");
  const [phone, setPhone] = useState(params.phone || "");
  const [residence, setResidence] = useState(params.residence || "");
  const [emergencyName, setEmergencyName] = useState(params.emergencyName || "");
  const [emergencyPhone, setEmergencyPhone] = useState(params.emergencyPhone || "");

  const isFormValid = () => {
    const emailValid = email && /^\S+@\S+\.\S+$/.test(email.trim());
    const phoneValid = phone && phone.trim().length >= 7;
    return emailValid && phoneValid;
  };

  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={2} total={5} />
          <Text style={styles.header}>Contact Details</Text>
          <Text style={styles.sub}>We'll use this info to keep you updated and to reach your emergency contact if needed.</Text>

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput style={styles.input} placeholder="Email" placeholderTextColor={colors.placeholder} value={email} onChangeText={setEmail} />

          <Text style={styles.fieldLabel}>Phone Number</Text>
          <TextInput style={styles.input} placeholder="Phone Number" placeholderTextColor={colors.placeholder} value={phone} onChangeText={setPhone} />

          <Text style={styles.fieldLabel}>Residential Address</Text>
          <TextInput style={styles.input} placeholder="Residential Address" placeholderTextColor={colors.placeholder} value={residence} onChangeText={setResidence} />

          <Text style={styles.fieldLabel}>Name of Emergency Contact</Text>
          <TextInput style={styles.input} placeholder="Name of Emergency Contact" placeholderTextColor={colors.placeholder} value={emergencyName} onChangeText={setEmergencyName} />

          <Text style={styles.fieldLabel}>Phone Number of Emergency Contact</Text>
          <TextInput style={styles.input} placeholder="Phone Number of Emergency Contact" placeholderTextColor={colors.placeholder} value={emergencyPhone} onChangeText={setEmergencyPhone} />

          <TouchableOpacity
            style={[
              styles.next,
              { backgroundColor: isFormValid() ? colors.primary : colors.border, opacity: isFormValid() ? 1 : 0.6 },
            ]}
            onPress={() => {
              if (!isFormValid()) return;
              router.push({
                pathname: "/Onboarding/Tenant/Tenantonboarding3",
                params: {
                  ...params,
                  email,
                  phone,
                  address: residence,
                  emergencyName,
                  emergencyCont: emergencyPhone,
                },
              });
            }}
            disabled={!isFormValid()}
          >
            <Text style={styles.nextText}>Next</Text>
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
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 6, padding: 12, fontSize: 14, backgroundColor: colors.inputBackground, color: colors.textDark, marginBottom: 12 },
    next: { paddingVertical: 14, borderRadius: 8, alignItems: "center", marginTop: 18 },
    nextText: { color: "#fff", fontWeight: "700" },
  });
}
