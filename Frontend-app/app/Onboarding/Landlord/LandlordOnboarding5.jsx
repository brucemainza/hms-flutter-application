// app/Onboarding/Landlord/LandlordOnboarding5.jsx
import React, { useMemo, useState } from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Alert, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { useTheme } from "../../../contexts/ThemeContext";
import { MaterialIcons } from "@expo/vector-icons";
import { registerLandlord, setAuthTokens, loginRequest } from "../../lib/api";

export default function LandlordOnboarding5() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const [submitting, setSubmitting] = useState(false);

  const styles = useMemo(() => createStyles(colors), [colors]);

  // Parse JSON fields
  const hostelImages = params.hostelImages ? JSON.parse(params.hostelImages) : [];
  const ownershipDocuments = params.ownershipDocuments ? JSON.parse(params.ownershipDocuments) : [];
  const featureTags = params.featureTags ? JSON.parse(params.featureTags) : [];
  const hostelRules = params.hostelRules ? JSON.parse(params.hostelRules) : [];
  const hostelTerms = params.hostelTerms ? JSON.parse(params.hostelTerms) : [];

  const getDocumentIcon = (type) => {
    if (type === 'pdf') return 'picture-as-pdf';
    if (type === 'image') return 'image';
    if (type === 'word') return 'description';
    return 'description';
  };

  const handleConfirm = async () => {
    try {
      setSubmitting(true);

      // Build payload matching Django serializer
      const payload = {
        username: params.username || "",
        password: params.password || "",
        password2: params.password2 || "",
        email: params.email || "",
        name: params.name || "",
        phone: params.phone || "",
        gender: params.gender || "",
        business_name: params.businessName || "",
        business_type: params.businessType || "",
        
        // Hostel information
        hostel_name: params.hostelName || "",
        hostel_address: params.hostelAddress || "",
        hostel_gender: params.hostelGender || "",
        hostel_price: params.hostelPrice ? parseInt(params.hostelPrice) : 0,
        hostel_features: params.features || "",
        hostel_feature_tags: featureTags.join(", "),
        hostel_rules: hostelRules.filter(rule => rule.trim() !== "").join(" | "),
        hostel_terms: hostelTerms.filter(term => term.trim() !== "").join(" | "),
        
        // Management info
        caretaker_name: params.caretakerName || "",
        caretaker_phone: params.caretakerPhone || "",
        
        // Signature
        signature_accepted: params.signatureAccepted === "true",
      };

      // Add identification number based on idType
      if (params.idType === "nrc" && params.nrc) {
        payload.nrc_number = params.nrc;
      } else if (params.idType === "passport" && params.passport) {
        payload.passport_number = params.passport;
      }

      console.log("=== LANDLORD REGISTRATION PAYLOAD ===");
      console.log("Payload:", JSON.stringify(payload, null, 2));
      console.log("Profile image exists:", !!params.profile_picture);
      console.log("Signature exists:", !!params.signature);
      console.log("Hostel images count:", hostelImages.length);
      console.log("Ownership documents count:", ownershipDocuments.length);

      // Call registerLandlord with all files
      const resp = await registerLandlord(
        payload,
        params.profile_picture || null,
        params.signature || null,
        hostelImages,
        ownershipDocuments
      );

      console.log("Registration response:", resp.data);

      // If backend returns tokens, store them
      if (resp?.data?.access && resp?.data?.refresh) {
        await setAuthTokens({ access: resp.data.access, refresh: resp.data.refresh });
      } else if (params.username && params.password) {
        // Otherwise attempt login
        await loginRequest(params.username, params.password);
      }

      // Navigate to congratulations screen
      router.push({
        pathname: "/Onboarding/Landlord/LandlordOnboardingCongrats",
        params: {
          username: params.username,
          name: params.name,
          businessName: params.businessName,
        }
      });
    } catch (err) {
      console.error("=== REGISTRATION ERROR ===");
      console.error("Full error:", err);
      console.error("Response data:", err.response?.data);
      console.error("Response status:", err.response?.status);
      
      let errorMessage = "Registration failed. Please check your information.";
      if (err.response?.data) {
        if (typeof err.response.data === 'object') {
          errorMessage = Object.entries(err.response.data)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('\n');
        } else {
          errorMessage = err.response.data;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.page}>
      <HeaderBack onPress={() => router.back()} />
      <View style={styles.container}>
        <ProgressBar step={5} total={5} />
        <Text style={styles.header}>Review Your Details</Text>
        <Text style={styles.sub}>
          Please confirm that all your information is correct. These details will be used for your hostel listing and verification.
        </Text>

        {/* Profile Picture */}
        {params.profile_picture ? (
          <View style={{ alignItems: "center", marginBottom: 16 }}>
            <Image source={{ uri: params.profile_picture }} style={[styles.profileImage, { borderColor: colors.primary }]} />
            <Text style={{ color: colors.textMuted, marginTop: 4 }}>Profile Picture</Text>
          </View>
        ) : null}

        {/* Step 1: Personal Information */}
        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Personal Information</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding1", params: { ...params, fromReview: "true" } })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Full Name: {params.name || ""}</Text>
          {params.idType === "nrc" ? (
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>NRC Number: {params.nrc || ""}</Text>
          ) : (
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>Passport Number: {params.passport || ""}</Text>
          )}
          {params.gender && <Text style={[styles.infoLine, { color: colors.textMuted }]}>Gender: {params.gender.charAt(0).toUpperCase() + params.gender.slice(1)}</Text>}
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Phone: {params.phone || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Email: {params.email || ""}</Text>
        </View>

        {/* Step 2: Hostel Information */}
        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Hostel Information</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding2", params: { ...params, fromReview: "true" } })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Hostel Name: {params.hostelName || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Hostel Address: {params.hostelAddress || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Hostel Gender: {params.hostelGender || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Monthly Price: ZMW {parseInt(params.hostelPrice || 0).toLocaleString()}</Text>
          
          {params.features && (
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>Features: {params.features}</Text>
          )}
          
          {featureTags.length > 0 && (
            <View style={styles.tagsContainer}>
              <Text style={[styles.infoLine, { color: colors.textMuted, marginBottom: 4 }]}>Tags:</Text>
              <View style={styles.tagsList}>
                {featureTags.map((tag, index) => (
                  <View key={index} style={[styles.tag, { backgroundColor: colors.primary + "20" }]}>
                    <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          
          {hostelImages.length > 0 && (
            <View style={styles.imagesSection}>
              <Text style={[styles.infoLine, { color: colors.textMuted, marginBottom: 4 }]}>Hostel Images ({hostelImages.length}):</Text>
              <FlatList
                data={hostelImages}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                  <Image source={{ uri: item }} style={[styles.previewImage, { borderColor: colors.border }]} />
                )}
                contentContainerStyle={styles.imagesList}
              />
            </View>
          )}
        </View>

        {/* Step 3: Management & Verification */}
        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Management & Verification</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding3", params: { ...params, fromReview: "true" } })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Caretaker: {params.caretakerName || ""}</Text>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Caretaker Phone: {params.caretakerPhone || ""}</Text>
          
          {hostelRules.filter(rule => rule.trim() !== "").length > 0 && (
            <View style={styles.listSection}>
              <Text style={[styles.infoLine, { color: colors.textMuted, marginBottom: 4 }]}>Hostel Rules:</Text>
              {hostelRules.filter(rule => rule.trim() !== "").map((rule, index) => (
                <Text key={index} style={[styles.listItem, { color: colors.textMuted }]}>
                  {index + 1}. {rule}
                </Text>
              ))}
            </View>
          )}
          
          {hostelTerms.filter(term => term.trim() !== "").length > 0 && (
            <View style={styles.listSection}>
              <Text style={[styles.infoLine, { color: colors.textMuted, marginBottom: 4 }]}>Terms & Conditions:</Text>
              {hostelTerms.filter(term => term.trim() !== "").map((term, index) => (
                <Text key={index} style={[styles.listItem, { color: colors.textMuted }]}>
                  {index + 1}. {term}
                </Text>
              ))}
            </View>
          )}
          
          {ownershipDocuments.length > 0 && (
            <View style={styles.documentsSection}>
              <Text style={[styles.infoLine, { color: colors.textMuted, marginBottom: 4 }]}>Ownership Proof ({ownershipDocuments.length} documents):</Text>
              {ownershipDocuments.map((doc, index) => (
                <View key={index} style={styles.documentItem}>
                  <MaterialIcons 
                    name={getDocumentIcon(doc.type)} 
                    size={20} 
                    color={colors.primary} 
                  />
                  <Text style={[styles.documentName, { color: colors.textMuted }]} numberOfLines={1}>
                    {doc.name}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Step 4: Account Security */}
        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          <View style={styles.infoHeader}>
            <Text style={[styles.infoTitle, { color: colors.textDark }]}>Account Security</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding4", params: { ...params, fromReview: "true" } })}>
              <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.infoLine, { color: colors.textMuted }]}>Username: {params.username || ""}</Text>
          
          {params.signature && (
            <View style={styles.signatureSection}>
              <Text style={[styles.infoLine, { color: colors.textMuted, marginBottom: 4 }]}>Digital Signature:</Text>
              <Image source={{ uri: params.signature }} style={[styles.signaturePreview, { borderColor: colors.border }]} />
            </View>
          )}
          
          <View style={styles.checkboxItem}>
            <MaterialIcons 
              name={params.signatureAccepted === "true" ? "check-circle" : "radio-button-unchecked"} 
              size={16} 
              color={params.signatureAccepted === "true" ? "#10b981" : colors.textMuted} 
            />
            <Text style={[styles.checkboxText, { color: params.signatureAccepted === "true" ? "#10b981" : colors.textMuted }]}>
              I understand this is a legal representation of my signature
            </Text>
          </View>
        </View>

        {/* Business Information (from params) */}
        {params.businessName && (
          <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
            <View style={styles.infoHeader}>
              <Text style={[styles.infoTitle, { color: colors.textDark }]}>Business Information</Text>
              <TouchableOpacity onPress={() => router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding1", params: { ...params, fromReview: "true" } })}>
                <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>Business Name: {params.businessName || ""}</Text>
            <Text style={[styles.infoLine, { color: colors.textMuted }]}>Business Type: {params.businessType || ""}</Text>
          </View>
        )}

        {/* Confirm Button */}
        <TouchableOpacity
          style={[styles.confirm, { backgroundColor: colors.primary }]}
          onPress={handleConfirm}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.confirmText}>Confirm & Register</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    container: { padding: 20 },
    header: { 
      fontSize: 20, 
      fontWeight: "700", 
      color: colors.textDark, 
      marginTop: 6, 
      marginBottom: 6, 
      textAlign: "center" 
    },
    sub: { 
      color: colors.textMuted, 
      marginBottom: 12, 
      textAlign: "center" 
    },
    confirm: { 
      paddingVertical: 14, 
      borderRadius: 8, 
      alignItems: "center", 
      marginTop: 18, 
      marginBottom: 30 
    },
    confirmText: { 
      color: "#fff", 
      fontWeight: "700" 
    },
    profileImage: { 
      width: 80, 
      height: 80, 
      borderRadius: 40, 
      borderWidth: 2 
    },
    infoSection: { 
      marginBottom: 16, 
      borderRadius: 8, 
      padding: 12 
    },
    infoHeader: { 
      flexDirection: "row", 
      justifyContent: "space-between", 
      alignItems: "center", 
      marginBottom: 6 
    },
    infoTitle: { 
      fontWeight: "700", 
      fontSize: 15 
    },
    infoLine: { 
      fontSize: 14, 
      marginBottom: 4 
    },
    editText: { 
      fontWeight: "600", 
      fontSize: 14 
    },
    
    // Tags
    tagsContainer: {
      marginTop: 4,
    },
    tagsList: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginTop: 2,
    },
    tag: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      marginRight: 6,
      marginBottom: 4,
    },
    tagText: {
      fontSize: 12,
      fontWeight: "500",
    },
    
    // Images
    imagesSection: {
      marginTop: 8,
    },
    imagesList: {
      paddingVertical: 4,
    },
    previewImage: {
      width: 80,
      height: 60,
      borderRadius: 6,
      borderWidth: 1,
      marginRight: 8,
    },
    
    // Lists
    listSection: {
      marginTop: 8,
    },
    listItem: {
      fontSize: 13,
      marginLeft: 8,
      marginBottom: 2,
    },
    
    // Documents
    documentsSection: {
      marginTop: 8,
    },
    documentItem: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 6,
      paddingVertical: 4,
    },
    documentName: {
      fontSize: 13,
      marginLeft: 8,
      flex: 1,
    },
    
    // Signature
    signatureSection: {
      marginTop: 8,
    },
    signaturePreview: {
      width: "100%",
      height: 60,
      resizeMode: "contain",
      borderRadius: 4,
      borderWidth: 1,
    },
    
    // Checkbox
    checkboxItem: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 8,
    },
    checkboxText: {
      fontSize: 13,
      marginLeft: 6,
      flex: 1,
    },
  });
}