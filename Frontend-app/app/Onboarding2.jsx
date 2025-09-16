// app/Onboarding2.jsx
import React, { useState } from "react";
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import HeaderBack from "../components/HeaderBack";
import ProgressBar from "../components/ProgressBar";
import InputField from "../components/InputField";
import Colors from "../constants/colors";

export default function Onboarding2() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [residence, setResidence] = useState("");
  const [emergency, setEmergency] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
    >
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }}>
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={2} total={4} />

          <Text style={styles.header}>Contact Details</Text>
          <Text style={styles.sub}>We'll use this info to keep you updated and to reach your emergency contact if needed.</Text>

          <Text style={styles.fieldLabel}>Email</Text>
          <InputField placeholder="Email" value={email} onChangeText={setEmail} />

          <Text style={styles.fieldLabel}>Phone Number</Text>
          <InputField placeholder="Phone Number" value={phone} onChangeText={setPhone} />

          <Text style={styles.fieldLabel}>Residential Address</Text>
          <InputField placeholder="Residential Address" value={residence} onChangeText={setResidence} />

          <Text style={styles.fieldLabel}>Name of Emergency Contact</Text>
          <InputField placeholder="Name of Emergency Contact" value={emergencyName} onChangeText={setEmergencyName} />

          <Text style={styles.fieldLabel}>Phone Number of Emergency Contact</Text>
          <InputField placeholder="Phone Number of Emergency Contact" value={emergencyPhone} onChangeText={setEmergencyPhone} />

          <TouchableOpacity
            style={styles.next}
            onPress={() =>
              router.push({
                pathname: "/Onboarding3",
                params: {
                  email,
                  phone,
                  residence,
                  emergencyName,
                  emergencyPhone,
                },
              })
            }
          >
            <Text style={styles.nextText}>Next</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 20 },
  header: { fontSize: 20, fontWeight: "700", color: Colors.textDark, marginTop: 6, marginBottom: 6, textAlign: "center" },
  sub: { color: Colors.textMuted, marginBottom: 12, textAlign: "center" },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textDark,
    marginBottom: 4,
    marginLeft: 2,
    marginTop: 10,
  },
  next: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 18
  },
  nextText: { color: "#fff", fontWeight: "700" }
});
