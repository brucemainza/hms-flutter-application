/*
Overview:
- Tenant screen for reviewing and signing contracts.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Presents contract content and signature flow; routed via Expo Router.
*/

import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Image, TextInput } from "react-native";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import { getAuthToken, API_BASE } from "../../services/api";
import BottomNav from "../../components/BottomNav";

export default function ContractSign() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { applicationId, contractId } = useLocalSearchParams();
  
  const [loading, setLoading] = useState(true);
  const [contract, setContract] = useState(null);
  const [step, setStep] = useState(1); // 1: Review, 2: Fill, 3: Sign
  const [formData, setFormData] = useState({
    start_date: "",
    end_date: "",
  });
  const [signature, setSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const signatureCanvasRef = useRef(null);

  useEffect(() => {
    fetchOrCreateContract();
  }, []);

  const fetchOrCreateContract = async () => {
    try {
      const baseUrl = API_BASE || "http://localhost:8000";
      const token = await getAuthToken();

      if (!contractId) {
        Alert.alert("Error", "Contract ID not provided. Please try accepting the offer again.");
        setLoading(false);
        router.back();
        return;
      }

      // Fetch contract details using the contract ID
      const response = await fetch(`${baseUrl}/apply/contracts/${contractId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const error = await response.json();
        Alert.alert("Error", error.detail || "Failed to load contract");
        setLoading(false);
        router.back();
        return;
      }

      const contractData = await response.json();
      setContract(contractData);
      setFormData({
        start_date: contractData.start_date || "",
        end_date: contractData.end_date || "",
      });
    } catch (e) {
      console.error("Failed to fetch contract:", e);
      Alert.alert("Error", "Failed to load contract");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveFormData = async () => {
    if (!formData.start_date || !formData.end_date) {
      Alert.alert("Validation", "Please fill in start and end dates");
      return;
    }

    // Calculate stay duration
    const start = new Date(formData.start_date);
    const end = new Date(formData.end_date);
    const months = Math.ceil((end - start) / (1000 * 60 * 60 * 24 * 30));

    try {
      const baseUrl = API_BASE || "http://localhost:8000";
      const token = await getAuthToken();

      const response = await fetch(`${baseUrl}/apply/contracts/${contract.id}/fill/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          start_date: formData.start_date,
          end_date: formData.end_date,
          stay_duration_months: months,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        Alert.alert("Error", error.detail || "Failed to save form data");
        return;
      }

      const updatedContract = await response.json();
      setContract(updatedContract.contract || updatedContract);
      setStep(3); // Move to signing step
    } catch (e) {
      console.error("Failed to save form data:", e);
      Alert.alert("Error", "Failed to save form data");
    }
  };

  const handleSignature = () => {
    Alert.alert("Signature Required", "How would you like to provide your signature?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Upload Image",
        onPress: pickSignatureImage,
      },
      {
        text: "Type Name",
        onPress: () => {
          Alert.prompt(
            "Enter your signature",
            "Type your full name as your signature",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Confirm",
                onPress: (text) => {
                  if (text) {
                    setSignature({ type: "text", data: text });
                  }
                },
              },
            ],
            "plain-text"
          );
        },
      },
    ]);
  };

  const pickSignatureImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        // Read file as base64
        const base64 = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        setSignature({ type: "image", data: base64, uri: asset.uri });
      }
    } catch (e) {
      console.error("Failed to pick signature image:", e);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const finalizeContract = async () => {
    if (!signature) {
      Alert.alert("Error", "Please provide your signature");
      return;
    }

    setSubmitting(true);
    try {
      const baseUrl = API_BASE || "http://localhost:8000";
      const token = await getAuthToken();

      const formData = new FormData();

      if (signature.type === "image") {
        // Upload image file
        formData.append("signature_image", {
          uri: signature.uri,
          type: "image/jpeg",
          name: "signature.jpg",
        });
      } else {
        // Create a text file for text signatures
        const textUri = FileSystem.documentDirectory + "signature.txt";
        await FileSystem.writeAsStringAsync(textUri, signature.data);
        formData.append("signature_image", {
          uri: textUri,
          type: "text/plain",
          name: "signature.txt",
        });
      }

      const response = await fetch(`${baseUrl}/apply/contracts/${contract.id}/finalize/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        Alert.alert("Error", error.detail || "Failed to finalize contract");
        setSubmitting(false);
        return;
      }

      Alert.alert("Success", "Contract signed successfully! Now proceed to payment.", [
        {
          text: "Make Payment",
          onPress: () => {
            router.push({
              pathname: "/(tenant)/Payment",
              params: {
                applicationId: applicationId.toString(),
                contractId: contractId.toString(),
              },
            });
          },
        },
      ]);
    } catch (e) {
      console.error("Failed to finalize contract:", e);
      Alert.alert("Error", "Failed to finalize contract: " + e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.centerContent, { paddingTop: insets.top }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!contract) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.centerContent, { paddingTop: insets.top }]}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.primary} />
          <Text style={[styles.errorText, { color: colors.textDark }]}>Failed to load contract</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textDark }]}>Contract Signing</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map((stepNum) => (
            <View key={stepNum} style={styles.stepContainer}>
              <View
                style={[
                  styles.stepCircle,
                  {
                    backgroundColor: step >= stepNum ? colors.primary : colors.inputBackground,
                  },
                ]}
              >
                {step > stepNum ? (
                  <Ionicons name="checkmark" size={16} color="#fff" />
                ) : (
                  <Text style={{ color: step >= stepNum ? "#fff" : colors.textMuted }}>{stepNum}</Text>
                )}
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  { color: step >= stepNum ? colors.primary : colors.textMuted },
                ]}
              >
                {stepNum === 1 ? "Review" : stepNum === 2 ? "Fill Details" : "Sign"}
              </Text>
            </View>
          ))}
        </View>

        {/* Step 1: Review Contract */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Contract Details</Text>
              <Text style={[styles.sectionText, { color: colors.textMuted }]}>
                Please review all contract details below before signing.
              </Text>

              {/* Applicant Section */}
              <Text style={[styles.subsectionTitle, { color: colors.textDark }]}>Applicant Information</Text>
              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Name</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.applicant?.first_name} {contract.application?.applicant?.last_name}
                </Text>
              </View>

              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Email</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.applicant?.email}
                </Text>
              </View>

              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>NRC Number</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.applicant?.nrc_number || "N/A"}
                </Text>
              </View>

              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Phone Number</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.applicant?.phone_number || "N/A"}
                </Text>
              </View>

              {/* Hostel Section */}
              <Text style={[styles.subsectionTitle, { color: colors.textDark }]}>Hostel Information</Text>
              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Block Name</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.block?.name}
                </Text>
              </View>

              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Landlord</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.block?.owner?.first_name} {contract.application?.block?.owner?.last_name}
                </Text>
              </View>

              {contract.application?.block?.landlord_signature && (
                <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Landlord Signature</Text>
                  <Image
                    source={{ uri: contract.application?.block?.landlord_signature }}
                    style={styles.signatureImage}
                    resizeMode="contain"
                  />
                </View>
              )}

              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Caretaker Name</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.block?.caretaker_name || "N/A"}
                </Text>
              </View>

              <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Caretaker Contact</Text>
                <Text style={[styles.infoValue, { color: colors.textDark }]}>
                  {contract.application?.block?.caretaker_number || "N/A"}
                </Text>
              </View>

              {/* Terms and Rules Section */}
              {contract.application?.block?.hostel_terms && (
                <View style={[styles.infoGroup, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Hostel Terms</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {contract.application?.block?.hostel_terms}
                  </Text>
                </View>
              )}

              {contract.application?.block?.hostel_rules && (
                <View style={styles.infoGroup}>
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Hostel Rules</Text>
                  <Text style={[styles.infoValue, { color: colors.textDark }]}>
                    {contract.application?.block?.hostel_rules}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.proceedButton, { backgroundColor: colors.primary }]}
                onPress={() => setStep(2)}
              >
                <Text style={styles.proceedButtonText}>I Agree, Set Dates</Text>
                <Ionicons name="arrow-forward" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Step 2: Fill Details */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Set Accommodation Dates</Text>
              <Text style={[styles.sectionText, { color: colors.textMuted }]}>
                Enter your check-in and check-out dates for this accommodation.
              </Text>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.textDark }]}>Start Date (Check-in) *</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBackground,
                      color: colors.textDark,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textMuted}
                  value={formData.start_date}
                  onChangeText={(text) => handleInputChange("start_date", text)}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: colors.textDark }]}>End Date (Check-out) *</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.inputBackground,
                      color: colors.textDark,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textMuted}
                  value={formData.end_date}
                  onChangeText={(text) => handleInputChange("end_date", text)}
                />
              </View>

              <TouchableOpacity
                style={[styles.proceedButton, { backgroundColor: colors.primary }]}
                onPress={saveFormData}
              >
                <Text style={styles.proceedButtonText}>Continue to Sign</Text>
                <Ionicons name="arrow-forward" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Step 3: Sign Contract */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Sign Contract</Text>

              <View style={[styles.signatureBox, { borderColor: colors.border }]}>
                {signature ? (
                  <View style={styles.signatureDisplay}>
                    {signature.type === "image" ? (
                      <Image
                        source={{ uri: signature.uri }}
                        style={styles.signatureImage}
                        resizeMode="contain"
                      />
                    ) : (
                      <Text style={[styles.signatureText, { color: colors.primary }]}>
                        {signature.data}
                      </Text>
                    )}
                  </View>
                ) : (
                  <Text style={[styles.signaturePlaceholder, { color: colors.textMuted }]}>
                    Your signature will appear here
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={[styles.signButton, { borderColor: colors.primary }]}
                onPress={handleSignature}
              >
                <Ionicons name="pencil-outline" size={16} color={colors.primary} />
                <Text style={[styles.signButtonText, { color: colors.primary }]}>Add Signature</Text>
              </TouchableOpacity>

              <Text style={[styles.agreementText, { color: colors.textMuted }]}>
                By signing, you agree to all terms and conditions outlined in this contract. You will be required to
                make payment after signing.
              </Text>

              <TouchableOpacity
                style={[styles.finalizeButton, { backgroundColor: colors.primary }]}
                onPress={finalizeContract}
                disabled={!signature || submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Ionicons name="checkmark-done" size={16} color="#fff" />
                    <Text style={styles.finalizeButtonText}>Finalize & Submit</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 120,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    marginTop: 12,
  },
  stepIndicator: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 24,
  },
  stepContainer: {
    alignItems: "center",
  },
  stepCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  stepContent: {
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 12,
  },
  infoGroup: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  signatureBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: 8,
    padding: 32,
    marginVertical: 16,
    minHeight: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  signatureImage: {
    width: 200,
    height: 60,
    marginTop: 8,
  },
  signatureDisplay: {
    alignItems: "center",
  },
  signatureImage: {
    width: 200,
    height: 100,
  },
  signatureText: {
    fontSize: 20,
    fontWeight: "700",
    fontStyle: "italic",
  },
  signaturePlaceholder: {
    fontSize: 14,
  },
  signButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 8,
  },
  signButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  agreementText: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
    textAlign: "center",
  },
  proceedButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  proceedButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  signButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 8,
  },
  finalizeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  finalizeButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
