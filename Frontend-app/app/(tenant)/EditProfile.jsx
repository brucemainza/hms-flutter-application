// app/(tenant)/EditProfile.jsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
  Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "../../contexts/ThemeContext";
import { getProfile, updateProfile } from "../lib/api";

export default function EditProfile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState(null);
  
  // Editable fields
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePictureUri, setProfilePictureUri] = useState(null);
  const [pictureRemoved, setPictureRemoved] = useState(false);
  const [fullScreenImageVisible, setFullScreenImageVisible] = useState(false);
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [program, setProgram] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await getProfile();
      const data = res.data;
      setProfileData(data);
      
      // Set editable fields
      setProfilePictureUri(data.profile_picture || null);
      setGender(data.gender || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
      setEmergencyName(data.emergencyName || "");
      setEmergencyPhone(data.emergencyCont || "");
      setProgram(data.study_program || "");
    } catch (err) {
      console.error("Error fetching profile:", err);
      Alert.alert("Error", "Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Please allow access to your photo library");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfilePictureUri(result.assets[0].uri);
        setProfilePicture(result.assets[0]);
        setPictureRemoved(false);
      }
    } catch (err) {
      console.error("Error picking image:", err);
      Alert.alert("Error", "Failed to select image");
    }
  };

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Please allow access to your camera");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfilePictureUri(result.assets[0].uri);
        setProfilePicture(result.assets[0]);
        setPictureRemoved(false);
      }
    } catch (err) {
      console.error("Error taking photo:", err);
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const removePicture = () => {
    Alert.alert(
      "Remove Profile Picture",
      "Are you sure you want to remove your profile picture?",
      [
        { text: "Cancel", onPress: () => {} },
        {
          text: "Remove",
          onPress: () => {
            setProfilePictureUri(null);
            setProfilePicture(null);
            setPictureRemoved(true);
          },
          style: "destructive",
        },
      ]
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const formData = new FormData();
      
      // Add editable text fields
      if (gender) formData.append("gender", gender);
      if (email) formData.append("email", email);
      if (phone) formData.append("phone", phone);
      if (address) formData.append("address", address);
      if (emergencyName) formData.append("emergencyName", emergencyName);
      if (emergencyPhone) formData.append("emergencyCont", emergencyPhone);
      if (program) formData.append("study_program", program);

      // Add profile picture if changed
      if (profilePicture) {
        const filename = profilePicture.uri.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : "image/jpeg";
        
        formData.append("profile_picture", {
          uri: profilePicture.uri,
          name: filename,
          type,
        });
      } else if (pictureRemoved) {
        // Send empty string to indicate removal
        formData.append("profile_picture", "");
      }

      await updateProfile(formData);
      Alert.alert("Success", "Profile updated successfully", [
        { text: "OK", onPress: () => router.back() }
      ]);
    } catch (err) {
      console.error("Error updating profile:", err);
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Edit Profile</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Picture Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Profile Picture</Text>
          <View style={styles.profilePictureContainer}>
            <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
              {profilePictureUri ? (
                <TouchableOpacity
                  style={styles.profileImageTouchable}
                  onPress={() => setFullScreenImageVisible(true)}
                >
                  <Image source={{ uri: profilePictureUri }} style={styles.profileImage} />
                  <View style={styles.fullScreenIconOverlay}>
                    <Ionicons name="expand" size={24} color="#fff" />
                  </View>
                </TouchableOpacity>
              ) : (
                <Text style={styles.avatarInitial}>
                  {((profileData?.name || "U")[0] + (profileData?.last_name || "")[0]).toUpperCase()}
                </Text>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={takePhoto}
              >
                <Ionicons name="camera" size={18} color="#fff" />
                <Text style={styles.actionButtonText}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={pickImage}
              >
                <Ionicons name="image" size={18} color="#fff" />
                <Text style={styles.actionButtonText}>Choose Photo</Text>
              </TouchableOpacity>

              {profilePictureUri && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: "#ef4444" }]}
                  onPress={removePicture}
                >
                  <Ionicons name="trash" size={18} color="#fff" />
                  <Text style={styles.actionButtonText}>Remove</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* Read-Only Personal Information */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Personal Information</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
            These fields cannot be changed. Contact support if you need to update them.
          </Text>
          
          <View style={[styles.readOnlyCard, { backgroundColor: colors.card }]}>
            <View style={styles.readOnlyItem}>
              <Text style={[styles.readOnlyLabel, { color: colors.textMuted }]}>Full Name</Text>
              <Text style={[styles.readOnlyValue, { color: colors.textDark }]}>
                {profileData?.name || "N/A"}
              </Text>
            </View>
            
            <View style={[styles.readOnlyItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
              <Text style={[styles.readOnlyLabel, { color: colors.textMuted }]}>Date of Birth</Text>
              <Text style={[styles.readOnlyValue, { color: colors.textDark }]}>
                {profileData?.dob || "N/A"}
              </Text>
            </View>

            <View style={[styles.readOnlyItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
              <Text style={[styles.readOnlyLabel, { color: colors.textMuted }]}>University</Text>
              <Text style={[styles.readOnlyValue, { color: colors.textDark }]}>
                {profileData?.university || "N/A"}
              </Text>
            </View>

            <View style={[styles.readOnlyItem, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
              <Text style={[styles.readOnlyLabel, { color: colors.textMuted }]}>Username</Text>
              <Text style={[styles.readOnlyValue, { color: colors.textDark }]}>
                {profileData?.username || "N/A"}
              </Text>
            </View>
          </View>
        </View>

        {/* Editable Fields */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Editable Information</Text>
          
          {/* Gender */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textDark }]}>Gender</Text>
            <View style={styles.genderButtons}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  { borderColor: colors.border },
                  gender === "male" && { backgroundColor: colors.primary, borderColor: colors.primary }
                ]}
                onPress={() => setGender("male")}
              >
                <Ionicons
                  name="male"
                  size={20}
                  color={gender === "male" ? "#fff" : colors.textMuted}
                />
                <Text style={[
                  styles.genderButtonText,
                  { color: gender === "male" ? "#fff" : colors.textMuted }
                ]}>
                  Male
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  { borderColor: colors.border },
                  gender === "female" && { backgroundColor: colors.primary, borderColor: colors.primary }
                ]}
                onPress={() => setGender("female")}
              >
                <Ionicons
                  name="female"
                  size={20}
                  color={gender === "female" ? "#fff" : colors.textMuted}
                />
                <Text style={[
                  styles.genderButtonText,
                  { color: gender === "female" ? "#fff" : colors.textMuted }
                ]}>
                  Female
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textDark }]}>Email Address</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.textDark }]}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textDark }]}>Phone Number</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="call-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.textDark }]}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter your phone number"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Address */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textDark }]}>Residential Address</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="home-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.textDark }]}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter your address"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </View>

          {/* Program */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textDark }]}>Program of Study</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="school-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.textDark }]}
                value={program}
                onChangeText={setProgram}
                placeholder="Enter your program"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </View>

          {/* Emergency Contact Name */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textDark }]}>Emergency Contact Name</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="person-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.textDark }]}
                value={emergencyName}
                onChangeText={setEmergencyName}
                placeholder="Enter emergency contact name"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          </View>

          {/* Emergency Contact Phone */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.textDark }]}>Emergency Contact Phone</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="call-outline" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.textDark }]}
                value={emergencyPhone}
                onChangeText={setEmergencyPhone}
                placeholder="Enter emergency contact phone"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Full-Screen Image Viewer Modal */}
      <Modal
        visible={fullScreenImageVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFullScreenImageVisible(false)}
      >
        <View style={styles.fullScreenImageContainer}>
          <TouchableOpacity
            style={styles.fullScreenCloseButton}
            onPress={() => setFullScreenImageVisible(false)}
          >
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {profilePictureUri && (
            <Image
              source={{ uri: profilePictureUri }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "500",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginBottom: 12,
  },
  profilePictureContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  profileImageTouchable: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenIconOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 60,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionButtonsContainer: {
    width: "100%",
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 10,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  fullScreenImageContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenImage: {
    width: "100%",
    height: "100%",
  },
  fullScreenCloseButton: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    fontSize: 40,
    fontWeight: "700",
    color: "#fff",
  },
  changePictureButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    gap: 8,
  },
  changePictureText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  readOnlyCard: {
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  readOnlyItem: {
    paddingVertical: 12,
  },
  readOnlyLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  readOnlyValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  genderButtons: {
    flexDirection: "row",
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  genderButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    marginBottom: 20,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
});
