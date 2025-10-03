// app/Onboarding4.jsx
import React from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../components/HeaderBack";
import ProgressBar from "../components/ProgressBar";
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
        <Text style={styles.sub}>
          Please confirm that your information is correct. These details will be used in your hostel application.
        </Text>

        {params.profileImage ? (
          <View style={{ alignItems: "center", marginBottom: 16 }}>
            <Image source={{ uri: params.profileImage }} style={styles.profileImage} />
            <Text style={{ color: Colors.textMuted, marginTop: 4 }}>Profile Picture</Text>
          </View>
        ) : null}

        <View style={styles.infoSection}>
          <View style={styles.infoHeader}>
            <Text style={styles.infoTitle}>Personal Details</Text>
            <TouchableOpacity onPress={() => router.push({
              pathname: "/Onboarding1",
              params: {
                name: params.name,
                dob: params.dob,
                gender: params.gender,
                profileImage: params.profileImage,
                email: params.email,
                phone: params.phone,
                residence: params.residence,
                emergencyName: params.emergencyName,
                emergencyPhone: params.emergencyPhone,
                institution: params.institution,
                program: params.program,
                studentIdImage: params.studentIdImage
              }
            })}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.infoLine}>Full Name: {params.name || ""}</Text>
          <Text style={styles.infoLine}>Date of Birth: {params.dob || ""}</Text>
          <Text style={styles.infoLine}>Gender: {params.gender || ""}</Text>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoHeader}>
            <Text style={styles.infoTitle}>Contact Details</Text>
            <TouchableOpacity onPress={() => router.push({
              pathname: "/Onboarding2",
              params: {
                name: params.name,
                dob: params.dob,
                gender: params.gender,
                profileImage: params.profileImage,
                email: params.email,
                phone: params.phone,
                residence: params.residence,
                emergencyName: params.emergencyName,
                emergencyPhone: params.emergencyPhone,
                institution: params.institution,
                program: params.program,
                studentIdImage: params.studentIdImage
              }
            })}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.infoLine}>Email: {params.email || ""}</Text>
          <Text style={styles.infoLine}>Phone Number: {params.phone || ""}</Text>
          <Text style={styles.infoLine}>Residential Address: {params.residence || ""}</Text>
          <Text style={styles.infoLine}>Emergency Contact Name: {params.emergencyName || ""}</Text>
          <Text style={styles.infoLine}>Emergency Contact Phone: {params.emergencyPhone || ""}</Text>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoHeader}>
            <Text style={styles.infoTitle}>Student Details</Text>
            <TouchableOpacity onPress={() => router.push({
              pathname: "/Onboarding3",
              params: {
                name: params.name,
                dob: params.dob,
                gender: params.gender,
                profileImage: params.profileImage,
                email: params.email,
                phone: params.phone,
                residence: params.residence,
                emergencyName: params.emergencyName,
                emergencyPhone: params.emergencyPhone,
                institution: params.institution,
                program: params.program,
                studentIdImage: params.studentIdImage
              }
            })}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.infoLine}>Institution: {params.institution || ""}</Text>
          <Text style={styles.infoLine}>Program of Study: {params.program || ""}</Text>
        </View>

        {params.studentIdImage ? (
          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Image source={{ uri: params.studentIdImage }} style={styles.studentIdImage} />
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
  infoSection: {
    marginBottom: 16,
    backgroundColor: "#F6F8FA",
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
    color: Colors.textDark,
    fontSize: 15,
  },
  infoLine: {
    color: Colors.textMuted,
    fontSize: 14,
    marginBottom: 2,
  },
  editText: {
    color: Colors.primary,
    fontWeight: "600",
    fontSize: 14,
  },
});
