// app/Onboarding4.jsx
import React from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../components/HeaderBack";
import ProgressBar from "../components/ProgressBar";
import InfoCard from "../components/InfoCard";
import Colors from "../constants/colors";

export default function Onboarding4() {
  const router = useRouter();
  const params = useLocalSearchParams();

  return (
    <ScrollView style={styles.page}>
      <HeaderBack onPress={() => router.back()} />
      <View style={styles.container}>
        <ProgressBar step={4} total={4} />
        <Text style={styles.header}>Review Your Details</Text>
        <Text style={styles.sub}>Please confirm that your information is correct. These details will be used in your hostel application.</Text>

        {/* Profile Picture */}
        {params.profileImage ? (
          <View style={{ alignItems: "center", marginBottom: 16 }}>
            <Image
              source={{ uri: params.profileImage }}
              style={styles.profileImage}
            />
            <Text style={{ color: Colors.textMuted, marginTop: 4 }}>Profile Picture</Text>
          </View>
        ) : null}

        <InfoCard
          title={params.name || ""}
          lines={[
            `${params.dob || ""}  ${params.gender || ""}`,
            params.email || "",
            params.phone || "",
            params.residence || "",
            `${params.emergencyName || ""} (${params.emergencyPhone || ""})`
          ]}
          onEdit={() => router.back()}
        />

        <InfoCard
          title={params.institution || ""}
          lines={[
            params.program || "",
            params.studentId ? `Student ID: ${params.studentId}` : ""
          ]}
          onEdit={() => router.back()}
        />

        {/* Student ID Image */}
        {params.studentIdImage ? (
          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Image
              source={{ uri: params.studentIdImage }}
              style={styles.studentIdImage}
            />
            <Text style={{ color: Colors.textMuted, marginTop: 4 }}>Student ID</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.confirm}
          onPress={() => router.push({ pathname: "/Congratulations", params })}
        >
          <Text style={styles.confirmText}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 20 },
  header: { fontSize: 20, fontWeight: "700", color: Colors.textDark, marginTop: 6, marginBottom: 6, textAlign: "center" },
  sub: { color: Colors.textMuted, marginBottom: 12, textAlign: "center" },
  confirm: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 18
  },
  confirmText: { color: "#fff", fontWeight: "700" },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  studentIdImage: {
    width: 120,
    height: 90,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
});
