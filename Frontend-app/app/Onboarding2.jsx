// app/Onboarding2.jsx
import React, { useState } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../components/HeaderBack";
import ProgressBar from "../components/ProgressBar";
import Colors from "../constants/colors";

export default function Onboarding2() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [email, setEmail] = useState(params.email || "");
  const [phone, setPhone] = useState(params.phone || "");
  const [residence, setResidence] = useState(params.residence || "");
  const [emergencyName, setEmergencyName] = useState(params.emergencyName || "");
  const [emergencyPhone, setEmergencyPhone] = useState(params.emergencyPhone || "");

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }}>
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={2} total={4} />
          <Text style={styles.header}>Contact Details</Text>
          <Text style={styles.sub}>We'll use this info to keep you updated and to reach your emergency contact if needed.</Text>

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} />

          <Text style={styles.fieldLabel}>Phone Number</Text>
          <TextInput style={styles.input} placeholder="Phone Number" value={phone} onChangeText={setPhone} />

          <Text style={styles.fieldLabel}>Residential Address</Text>
          <TextInput style={styles.input} placeholder="Residential Address" value={residence} onChangeText={setResidence} />

          <Text style={styles.fieldLabel}>Name of Emergency Contact</Text>
          <TextInput style={styles.input} placeholder="Name of Emergency Contact" value={emergencyName} onChangeText={setEmergencyName} />

          <Text style={styles.fieldLabel}>Phone Number of Emergency Contact</Text>
          <TextInput style={styles.input} placeholder="Phone Number of Emergency Contact" value={emergencyPhone} onChangeText={setEmergencyPhone} />

          <TouchableOpacity
            style={styles.next}
            onPress={() => router.push({
              pathname: "/Onboarding3",
              params: {
                ...params,
                email,
                phone,
                residence,
                emergencyName,
                emergencyPhone,
              }
            })}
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
  fieldLabel: { fontSize: 14, fontWeight: "600", color: Colors.textDark, marginBottom: 4, marginLeft: 2, marginTop: 10 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: 6, padding: 12, fontSize: 14, backgroundColor: "#fff", marginBottom: 12 },
  next: { backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 8, alignItems: "center", marginTop: 18 },
  nextText: { color: "#fff", fontWeight: "700" },
});
