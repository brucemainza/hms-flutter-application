// app/Onboarding3.jsx
import React, { useState } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image, KeyboardAvoidingView, Platform, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import HeaderBack from "../components/HeaderBack";
import ProgressBar from "../components/ProgressBar";
import Colors from "../constants/colors";

export default function Onboarding3() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [institution, setInstitution] = useState(params.institution || "");
  const [program, setProgram] = useState(params.program || "");
  const [studentIdImage, setStudentIdImage] = useState(params.studentIdImage || null);

  const pickStudentId = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setStudentIdImage(result.assets[0].uri);
    }
  };

  const takeStudentId = async () => {
    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setStudentIdImage(result.assets[0].uri);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }}>
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={3} total={4} />
          <Text style={styles.header}>Student Verification</Text>
          <Text style={styles.sub}>Confirm your student status so we can validate your eligibility for hostels.</Text>

          <Text style={styles.fieldLabel}>Name of Institution</Text>
          <TextInput style={styles.input} placeholder="Name of Institution" value={institution} onChangeText={setInstitution} />

          <Text style={styles.fieldLabel}>Program of Study</Text>
          <TextInput style={styles.input} placeholder="Program of Study" value={program} onChangeText={setProgram} />

          <Text style={styles.fieldLabel}>Upload Student ID</Text>
          <View style={styles.uploadBox}>
            <TouchableOpacity style={styles.cloudBtn} onPress={pickStudentId}>
              <Image source={require("../assets/cloud-upload.png")} style={styles.cloudIcon} resizeMode="contain" />
              <Text style={styles.uploadText}>Tap to Upload Photo</Text>
            </TouchableOpacity>
            <Text style={{ color: Colors.textMuted, marginVertical: 6 }}>or</Text>
            <TouchableOpacity style={styles.takeBtn} onPress={takeStudentId}>
              <Text style={styles.takeBtnText}>Take Picture</Text>
            </TouchableOpacity>
            {studentIdImage && <Image source={{ uri: studentIdImage }} style={styles.idPreview} />}
          </View>

          <TouchableOpacity
            style={styles.next}
            onPress={() => router.push({
              pathname: "/Onboarding4",
              params: {
                ...params,
                institution,
                program,
                studentIdImage,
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
  uploadBox: { backgroundColor: "#F6F8FA", borderRadius: 8, padding: 18, alignItems: "center", marginBottom: 18, borderWidth: 1, borderColor: Colors.border },
  cloudBtn: { alignItems: "center", marginBottom: 4 },
  cloudIcon: { width: 36, height: 36, marginBottom: 6, tintColor: Colors.textMuted },
  uploadText: { color: Colors.textMuted, fontSize: 13, marginBottom: 2 },
  takeBtn: { backgroundColor: Colors.primary, borderRadius: 6, paddingVertical: 8, paddingHorizontal: 24, marginTop: 2 },
  takeBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  idPreview: { width: 100, height: 75, borderRadius: 8, marginTop: 10, borderWidth: 2, borderColor: Colors.primary },
  next: { backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 8, alignItems: "center", marginTop: 18 },
  nextText: { color: "#fff", fontWeight: "700" },
});
