// app/Onboarding1.jsx
import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Platform, Image, KeyboardAvoidingView } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import Colors from "../constants/colors";
import HeaderBack from "../components/HeaderBack";
import ProgressBar from "../components/ProgressBar";
// import UploadBox from "../components/UploadBox"; // We'll inline this for customization
import InputField from "../components/InputField";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function Onboarding1() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const d = selectedDate;
      const formatted = `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;
      setDob(formatted);
    }
  };

  // Open file manager (gallery)
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

  // Open camera
  const takePicture = async () => {
    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24} // adjust if needed
    >
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }}>
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={1} total={4} />

          <Text style={styles.header}>About You</Text>
          <Text style={styles.sub}>Let's set up your profile so applying for hostels is quick and easy.</Text>

          {/* Upload Profile Picture */}
          <Text style={styles.fieldLabel}>Upload Profile Picture</Text>
          <View style={styles.uploadBox}>
            <TouchableOpacity style={styles.cloudBtn} onPress={pickImage}>
              <Image
                source={require("../assets/cloud-upload.png")}
                style={styles.cloudIcon}
                resizeMode="contain"
              />
              <Text style={styles.uploadText}>Tap to Upload Photo</Text>
            </TouchableOpacity>
            <Text style={{ color: Colors.textMuted, marginVertical: 6 }}>or</Text>
            <TouchableOpacity style={styles.takeBtn} onPress={takePicture}>
              <Text style={styles.takeBtnText}>Take Picture</Text>
            </TouchableOpacity>
            {profileImage && (
              <Image source={{ uri: profileImage }} style={styles.profilePreview} />
            )}
          </View>

          {/* Full Name */}
          <Text style={styles.fieldLabel}>Full Name</Text>
          <InputField placeholder="Full Name" value={name} onChangeText={setName} />

          <View style={styles.row}>
            {/* Date of Birth */}
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.fieldLabel}>Date of Birth</Text>
              <TouchableOpacity
                style={[styles.smallInput, { justifyContent: "center" }]}
                onPress={() => setShowDatePicker(true)}
                activeOpacity={0.8}
              >
                <Text style={{ color: dob ? Colors.textDark : Colors.textMuted }}>
                  {dob || "mm/dd/yyyy"}
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={dob ? new Date(dob) : new Date()}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                />
              )}
            </View>
            {/* Gender */}
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={[styles.smallInput, { padding: 0, justifyContent: "center" }]}>
                <TouchableOpacity
                  style={{ padding: 12 }}
                  onPress={() => setShowGenderDropdown((prev) => !prev)}
                  activeOpacity={0.8}
                >
                  <Text style={{ color: gender ? Colors.textDark : Colors.textMuted }}>
                    {gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : "Select Gender"}
                  </Text>
                </TouchableOpacity>
                {showGenderDropdown && (
                  <View style={styles.dropdown}>
                    <TouchableOpacity onPress={() => { setGender("male"); setShowGenderDropdown(false); }}>
                      <Text style={styles.dropdownItem}>Male</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setGender("female"); setShowGenderDropdown(false); }}>
                      <Text style={styles.dropdownItem}>Female</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.next} onPress={() => router.push({
  pathname: "/Onboarding2",
  params: {
    name,
    dob,
    gender,
    profileImage, // <-- pass the image URI
    // ...other fields
  }
})}>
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
  header: { fontSize: 20, fontWeight: "700", color: Colors.textDark, marginTop: 6, marginBottom: 6 , textAlign: "center"},
  sub: { color: Colors.textMuted, marginBottom: 12, textAlign: "center" },
  row: { flexDirection: "row", marginBottom: 12 },
  smallInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#fff",
    minHeight: 48,
  },
  next: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 18
  },
  nextText: { color: "#fff", fontWeight: "700" },
  dropdown: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    zIndex: 10,
    elevation: 3,
  },
  dropdownItem: {
    padding: 12,
    fontSize: 14,
    color: Colors.textDark,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textDark,
    marginBottom: 4,
    marginLeft: 2,
  },
  uploadBox: {
    backgroundColor: "#F6F8FA",
    borderRadius: 8,
    padding: 18,
    alignItems: "center",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cloudBtn: {
    alignItems: "center",
    marginBottom: 4,
  },
  cloudIcon: {
    width: 36,
    height: 36,
    marginBottom: 6,
    tintColor: Colors.textMuted,
  },
  uploadText: {
    color: Colors.textMuted,
    fontSize: 13,
    marginBottom: 2,
  },
  takeBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 24,
    marginTop: 2,
  },
  takeBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  profilePreview: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginTop: 10,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
});
