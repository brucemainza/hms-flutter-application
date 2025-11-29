// app/Onboarding/Landlord/LandlordOnboarding2.jsx
import React, { useState, useMemo } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  KeyboardAvoidingView,
  TextInput,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { MaterialIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "../../../contexts/ThemeContext";

export default function LandlordOnboarding2() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const [name, setName] = useState(params.name || "");
  const [nrc, setNrc] = useState(params.nrc || "");
  const [passport, setPassport] = useState(params.passport || "");
  const [dob, setDob] = useState(params.dob || "");
  const [gender, setGender] = useState(params.gender || "");
  const [phone, setPhone] = useState(params.phone || "");
  const [alternativePhone, setAlternativePhone] = useState(params.alternativePhone || "");
  const [profileImage, setProfileImage] = useState(params.profileImage || null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [nrcError, setNrcError] = useState("");
  const [idType, setIdType] = useState(params.idType || "nrc"); // "nrc" or "passport"

  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const d = selectedDate;
      const formatted = `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;
      setDob(formatted);
    }
  };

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

  const handleNrcChange = (text) => {
    let digits = text.replace(/\D/g, "");
    if (digits.length > 6 && digits.length <= 8) {
      digits = digits.slice(0, 6) + "/" + digits.slice(6);
    } else if (digits.length > 8) {
      digits = digits.slice(0, 6) + "/" + digits.slice(6, 8) + "/" + digits.slice(8, 9);
    }
    setNrc(digits);
    const nrcPattern = /^\d{6}\/\d{2}\/\d{1}$/;
    setNrcError(nrcPattern.test(digits) || digits === "" ? "" : "Invalid NRC");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={[styles.page]} contentContainerStyle={{ flexGrow: 1 }}>
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={1} total={5} />
          <Text style={styles.header}>Personal Details</Text>
          <Text style={styles.sub}>Let's verify your identity to ensure secure account management.</Text>

          <Text style={styles.fieldLabel}>Upload Profile Picture</Text>
          <View style={styles.uploadBox}>
            <TouchableOpacity style={styles.cloudBtn} onPress={pickImage}>
              <Image source={require("../../../assets/cloud-upload.png")} style={styles.cloudIcon} resizeMode="contain" />
              <Text style={styles.uploadText}>Tap to Upload Photo</Text>
            </TouchableOpacity>
            <Text style={{ color: colors.textMuted, marginVertical: 6 }}>or</Text>
            <TouchableOpacity style={styles.takeBtn} onPress={takePicture}>
              <Text style={styles.takeBtnText}>Take Picture</Text>
            </TouchableOpacity>
            {profileImage && <Image source={{ uri: profileImage }} style={styles.profilePreview} />}
          </View>

          <Text style={styles.fieldLabel}>Full Name</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Full Name" 
            placeholderTextColor={colors.placeholder} 
            value={name} 
            onChangeText={setName} 
          />

          <Text style={styles.fieldLabel}>ID Type</Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={[
                styles.idTypeButton,
                idType === "nrc" && { backgroundColor: colors.primary + "20", borderColor: colors.primary },
                { borderColor: colors.border },
              ]}
              onPress={() => {
                setIdType("nrc");
                setPassport("");
              }}
            >
              <Text style={[styles.idTypeText, { color: idType === "nrc" ? colors.primary : colors.textDark }]}>
                NRC
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.idTypeButton,
                idType === "passport" && { backgroundColor: colors.primary + "20", borderColor: colors.primary },
                { borderColor: colors.border },
              ]}
              onPress={() => {
                setIdType("passport");
                setNrc("");
                setNrcError("");
              }}
            >
              <Text style={[styles.idTypeText, { color: idType === "passport" ? colors.primary : colors.textDark }]}>
                Passport
              </Text>
            </TouchableOpacity>
          </View>

          {idType === "nrc" ? (
            <>
              <Text style={styles.fieldLabel}>NRC Number</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 123456/78/9"
                placeholderTextColor={colors.placeholder}
                value={nrc}
                onChangeText={handleNrcChange}
                keyboardType="numeric"
              />
              {nrcError ? <Text style={styles.errorText}>{nrcError}</Text> : null}
            </>
          ) : (
            <>
              <Text style={styles.fieldLabel}>Passport Number</Text>
              <TextInput
                style={styles.input}
                placeholder="Passport Number"
                placeholderTextColor={colors.placeholder}
                value={passport}
                onChangeText={setPassport}
              />
            </>
          )}

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.fieldLabel}>Date of Birth</Text>
              <TouchableOpacity style={[styles.smallInput, styles.inputWithIcon]} onPress={() => setShowDatePicker(true)} activeOpacity={0.8}>
                <Text style={{ color: dob ? colors.textDark : colors.textMuted }}>{dob || "mm/dd/yyyy"}</Text>
                <MaterialIcons name="calendar-today" size={22} color={colors.textMuted} />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker value={dob ? new Date(dob) : new Date()} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"} onChange={handleDateChange} maximumDate={new Date()} />
              )}
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Gender (Optional)</Text>
              <TouchableOpacity style={[styles.smallInput, styles.inputWithIcon]} onPress={() => setShowGenderDropdown((prev) => !prev)} activeOpacity={0.8}>
                <Text style={{ color: gender ? colors.textDark : colors.textMuted }}>{gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : "Select Gender"}</Text>
                <MaterialIcons name="arrow-drop-down" size={26} color={colors.textMuted} />
              </TouchableOpacity>

              {showGenderDropdown && (
                <View style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TouchableOpacity onPress={() => { setGender("male"); setShowGenderDropdown(false); }}>
                    <Text style={[styles.dropdownItem, { color: colors.textDark }]}>Male</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setGender("female"); setShowGenderDropdown(false); }}>
                    <Text style={[styles.dropdownItem, { color: colors.textDark }]}>Female</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          <Text style={styles.fieldLabel}>Phone Number (Primary)</Text>
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor={colors.placeholder}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Text style={styles.fieldLabel}>Alternative Phone (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Alternative Phone Number"
            placeholderTextColor={colors.placeholder}
            value={alternativePhone}
            onChangeText={setAlternativePhone}
            keyboardType="phone-pad"
          />

          <TouchableOpacity
            style={[styles.next, { backgroundColor: colors.primary }]}
            onPress={() => router.push({
              pathname: "/Onboarding/Landlord/LandlordOnboarding3",
              params: { 
                name, 
                nrc: idType === "nrc" ? nrc : "", 
                passport: idType === "passport" ? passport : "",
                idType,
                dob, 
                gender, 
                phone,
                alternativePhone,
                profileImage 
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

function createStyles(colors) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    container: { padding: 20 },
    header: { fontSize: 20, fontWeight: "700", color: colors.textDark, marginTop: 6, marginBottom: 6, textAlign: "center" },
    sub: { color: colors.textMuted, marginBottom: 12, textAlign: "center" },
    fieldLabel: { fontSize: 14, fontWeight: "600", color: colors.textDark, marginBottom: 4, marginLeft: 2, marginTop: 10 },
    uploadBox: { backgroundColor: colors.card, borderRadius: 8, padding: 18, alignItems: "center", marginBottom: 18, borderWidth: 1, borderColor: colors.border },
    cloudBtn: { alignItems: "center", marginBottom: 4 },
    cloudIcon: { width: 36, height: 36, marginBottom: 6, tintColor: colors.textMuted },
    uploadText: { color: colors.textMuted, fontSize: 13, marginBottom: 2 },
    takeBtn: { backgroundColor: colors.primary, borderRadius: 6, paddingVertical: 8, paddingHorizontal: 24, marginTop: 2 },
    takeBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
    profilePreview: { width: 60, height: 60, borderRadius: 30, marginTop: 10, borderWidth: 2, borderColor: colors.primary },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: 6, padding: 12, fontSize: 14, backgroundColor: colors.inputBackground, color: colors.textDark, marginBottom: 6 },
    row: { flexDirection: "row", marginBottom: 12 },
    smallInput: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 6, padding: 12, fontSize: 14, backgroundColor: colors.inputBackground, minHeight: 48 },
    inputWithIcon: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    dropdown: { position: "absolute", top: 68, left: 0, right: 0, borderWidth: 1, borderRadius: 6, zIndex: 10, elevation: 3 },
    dropdownItem: { padding: 15, fontSize: 14 },
    idTypeButton: { flex: 1, borderWidth: 1, borderRadius: 6, padding: 12, alignItems: "center", marginHorizontal: 4 },
    idTypeText: { fontSize: 14, fontWeight: "600" },
    next: { paddingVertical: 14, borderRadius: 8, alignItems: "center", marginTop: 18, marginBottom: 30 },
    nextText: { color: "#fff", fontWeight: "700" },
    errorText: { color: "red", fontSize: 12, marginLeft: 4, marginTop: -4, marginBottom: 6 },
  });
}

