// app/Onboarding/Landlord/LandlordOnboarding3.jsx
import React, { useState, useMemo } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Image,
  FlatList,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from 'expo-file-system';
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import { useTheme } from "../../../contexts/ThemeContext";

export default function LandlordOnboarding3() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const [caretakerName, setCaretakerName] = useState(params.caretakerName || "");
  const [caretakerPhone, setCaretakerPhone] = useState(params.caretakerPhone || "");
  const [ownershipDocuments, setOwnershipDocuments] = useState(
    params.ownershipDocuments ? JSON.parse(params.ownershipDocuments) : []
  );
  const [hostelRules, setHostelRules] = useState(params.hostelRules ? JSON.parse(params.hostelRules) : [""]);
  const [hostelTerms, setHostelTerms] = useState(params.hostelTerms ? JSON.parse(params.hostelTerms) : [""]);
  
  const [caretakerNameError, setCaretakerNameError] = useState("");
  const [caretakerPhoneError, setCaretakerPhoneError] = useState("");
  const [maxDocumentsError, setMaxDocumentsError] = useState("");

  const styles = useMemo(() => createStyles(colors), [colors]);

  const MAX_DOCUMENTS = 3;
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
  const ALLOWED_DOC_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  const pickDocument = async () => {
    if (ownershipDocuments.length >= MAX_DOCUMENTS) {
      setMaxDocumentsError(`Maximum ${MAX_DOCUMENTS} documents allowed`);
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ALLOWED_DOC_TYPES,
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        
        // Check file size
        if (asset.size && asset.size > MAX_FILE_SIZE) {
          setMaxDocumentsError("Document size must be less than 5MB");
          return;
        }

        const newDocument = {
          uri: asset.uri,
          name: asset.name,
          size: asset.size,
          mimeType: asset.mimeType,
          type: getDocumentType(asset.mimeType),
        };

        setOwnershipDocuments([...ownershipDocuments, newDocument]);
        setMaxDocumentsError("");
      }
    } catch (err) {
      console.error('Error picking document:', err);
      setMaxDocumentsError("Failed to pick document");
    }
  };

  const getDocumentType = (mimeType) => {
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType === 'image/jpeg' || mimeType === 'image/png') return 'image';
    if (mimeType.includes('word')) return 'word';
    return 'document';
  };

  const removeDocument = (index) => {
    const newDocuments = ownershipDocuments.filter((_, i) => i !== index);
    setOwnershipDocuments(newDocuments);
    if (newDocuments.length < MAX_DOCUMENTS) {
      setMaxDocumentsError("");
    }
  };

  const handleCaretakerNameChange = (text) => {
    const filtered = text.replace(/[^A-Za-z\s]/g, "");
    setCaretakerName(filtered);
    setCaretakerNameError(filtered && filtered.trim().length < 3 ? "Name must be at least 3 characters" : "");
  };

  const handleCaretakerPhoneChange = (text) => {
    // Allow digits only and limit to 10
    const digits = text.replace(/\D/g, "").slice(0, 10);
    setCaretakerPhone(digits);
    setCaretakerPhoneError(digits && digits.length !== 10 ? "Phone must be 10 digits" : "");
  };

  const handleRuleChange = (index, text) => {
    const newRules = [...hostelRules];
    newRules[index] = text;
    setHostelRules(newRules);
  };

  const addRule = () => {
    setHostelRules([...hostelRules, ""]);
  };

  const removeRule = (index) => {
    if (hostelRules.length > 1) {
      const newRules = hostelRules.filter((_, i) => i !== index);
      setHostelRules(newRules);
    }
  };

  const handleTermChange = (index, text) => {
    const newTerms = [...hostelTerms];
    newTerms[index] = text;
    setHostelTerms(newTerms);
  };

  const addTerm = () => {
    setHostelTerms([...hostelTerms, ""]);
  };

  const removeTerm = (index) => {
    if (hostelTerms.length > 1) {
      const newTerms = hostelTerms.filter((_, i) => i !== index);
      setHostelTerms(newTerms);
    }
  };

  const isFormValid = () => {
    const caretakerNameValid = caretakerName && caretakerName.trim().length >= 3;
    const caretakerPhoneValid = caretakerPhone && caretakerPhone.length === 10;
    const hasAtLeastOneDocument = ownershipDocuments.length > 0;
    
    return caretakerNameValid && caretakerPhoneValid && hasAtLeastOneDocument;
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={3} total={5} />
          <Text style={styles.header}>Management & Verification</Text>
          <Text style={styles.sub}>
            Provide proof and management details to verify your hostel and keep communication smooth.
          </Text>

          {/* Caretaker Name */}
          <Text style={styles.fieldLabel}>Caretaker Name</Text>
          <TextInput
            style={[styles.input, caretakerNameError && { borderColor: "#ef4444" }]}
            placeholder="Full name of hostel caretaker"
            placeholderTextColor={colors.placeholder}
            value={caretakerName}
            onChangeText={handleCaretakerNameChange}
          />
          {caretakerNameError ? <Text style={styles.errorText}>{caretakerNameError}</Text> : null}

          {/* Caretaker Phone Number */}
          <Text style={styles.fieldLabel}>Caretaker Phone Number</Text>
          <TextInput
            style={[styles.input, caretakerPhoneError && { borderColor: "#ef4444" }]}
            placeholder="10-digit phone number"
            placeholderTextColor={colors.placeholder}
            value={caretakerPhone}
            onChangeText={handleCaretakerPhoneChange}
            keyboardType="phone-pad"
            maxLength={10}
          />
          {caretakerPhoneError ? <Text style={styles.errorText}>{caretakerPhoneError}</Text> : null}

          {/* Proof of Hostel Ownership */}
          <Text style={styles.fieldLabel}>Proof of Hostel Ownership</Text>
          <Text style={[styles.helpText, { color: colors.textMuted, marginBottom: 8 }]}>
            Upload documents like Title Deeds, Certifications, etc. (Max: {MAX_DOCUMENTS})
          </Text>
          
          <View style={styles.uploadBox}>
            <TouchableOpacity style={styles.uploadButton} onPress={pickDocument}>
              <MaterialIcons name="cloud-upload" size={36} color={colors.textMuted} />
              <Text style={styles.uploadText}>Tap to Upload Documents</Text>
              <Text style={[styles.uploadSubtext, { color: colors.textMuted }]}>
                Max {MAX_DOCUMENTS} documents, 5MB each (PDF, Images, Word)
              </Text>
            </TouchableOpacity>
            
            {maxDocumentsError ? <Text style={styles.errorText}>{maxDocumentsError}</Text> : null}
            
            {/* Documents List */}
            {ownershipDocuments.length > 0 && (
              <View style={styles.documentsContainer}>
                <Text style={[styles.documentsCount, { color: colors.textMuted }]}>
                  {ownershipDocuments.length} of {MAX_DOCUMENTS} documents
                </Text>
                <FlatList
                  data={ownershipDocuments}
                  scrollEnabled={false}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item, index }) => (
                    <View style={styles.documentItem}>
                      <View style={styles.documentInfo}>
                        <MaterialIcons 
                          name={item.type === 'pdf' ? 'picture-as-pdf' : 
                                item.type === 'image' ? 'image' : 
                                'description'} 
                          size={24} 
                          color={colors.primary} 
                        />
                        <View style={styles.documentDetails}>
                          <Text 
                            style={[styles.documentName, { color: colors.textDark }]}
                            numberOfLines={1}
                            ellipsizeMode="middle"
                          >
                            {item.name}
                          </Text>
                          <Text style={[styles.documentSize, { color: colors.textMuted }]}>
                            {(item.size / 1024 / 1024).toFixed(2)} MB • {item.type.toUpperCase()}
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity 
                        style={styles.removeDocumentButton}
                        onPress={() => removeDocument(index)}
                      >
                        <MaterialIcons name="close" size={20} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  )}
                  contentContainerStyle={styles.documentsList}
                />
              </View>
            )}
          </View>

          {/* Hostel Rules */}
          <Text style={styles.fieldLabel}>Hostel Rules</Text>
          <Text style={[styles.helpText, { color: colors.textMuted, marginBottom: 8 }]}>
            List the rules for hostel residents (one per line)
          </Text>
          
          {hostelRules.map((rule, index) => (
            <View key={index} style={styles.ruleItem}>
              <View style={styles.ruleNumber}>
                <Text style={[styles.ruleNumberText, { color: colors.textDark }]}>{index + 1}.</Text>
              </View>
              <TextInput
                style={[styles.input, styles.ruleInput]}
                placeholder={`Rule ${index + 1}`}
                placeholderTextColor={colors.placeholder}
                value={rule}
                onChangeText={(text) => handleRuleChange(index, text)}
                multiline
              />
              {hostelRules.length > 1 && (
                <TouchableOpacity 
                  style={styles.removeRuleButton}
                  onPress={() => removeRule(index)}
                >
                  <MaterialIcons name="remove-circle" size={24} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}
          
          <TouchableOpacity style={styles.addButton} onPress={addRule}>
            <MaterialIcons name="add-circle" size={20} color={colors.primary} />
            <Text style={[styles.addButtonText, { color: colors.primary }]}>Add Another Rule</Text>
          </TouchableOpacity>

          {/* Hostel Terms and Conditions */}
          <Text style={styles.fieldLabel}>Hostel Terms and Conditions</Text>
          <Text style={[styles.helpText, { color: colors.textMuted, marginBottom: 8 }]}>
            List the legal terms and conditions (one per line)
          </Text>
          
          {hostelTerms.map((term, index) => (
            <View key={index} style={styles.ruleItem}>
              <View style={styles.ruleNumber}>
                <Text style={[styles.ruleNumberText, { color: colors.textDark }]}>{index + 1}.</Text>
              </View>
              <TextInput
                style={[styles.input, styles.ruleInput]}
                placeholder={`Term ${index + 1}`}
                placeholderTextColor={colors.placeholder}
                value={term}
                onChangeText={(text) => handleTermChange(index, text)}
                multiline
              />
              {hostelTerms.length > 1 && (
                <TouchableOpacity 
                  style={styles.removeRuleButton}
                  onPress={() => removeTerm(index)}
                >
                  <MaterialIcons name="remove-circle" size={24} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}
          
          <TouchableOpacity style={styles.addButton} onPress={addTerm}>
            <MaterialIcons name="add-circle" size={20} color={colors.primary} />
            <Text style={[styles.addButtonText, { color: colors.primary }]}>Add Another Term</Text>
          </TouchableOpacity>

          {/* Next Button */}
          <TouchableOpacity
            style={[styles.next, { 
              backgroundColor: isFormValid() ? colors.primary : colors.border, 
              opacity: isFormValid() ? 1 : 0.6 
            }]}
            onPress={() => {
              if (!isFormValid()) return;
              const nextParams = {
                ...params,
                caretakerName,
                caretakerPhone,
                ownershipDocuments: JSON.stringify(ownershipDocuments),
                hostelRules: JSON.stringify(hostelRules.filter(rule => rule.trim() !== "")),
                hostelTerms: JSON.stringify(hostelTerms.filter(term => term.trim() !== "")),
              };
              // If coming from review, go back to review; otherwise continue to next step
              if (params.fromReview === "true") {
                router.replace({ pathname: "/Onboarding/Landlord/LandlordOnboarding4", params: nextParams });
              } else {
                router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding4", params: nextParams });
              }
            }}
            disabled={!isFormValid()}
          >
            <Text style={styles.nextText}>
              {params.fromReview === "true" ? "Save & Return to Review" : "Next"}
            </Text>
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
    fieldLabel: { 
      fontSize: 14, 
      fontWeight: "600", 
      color: colors.textDark, 
      marginBottom: 4, 
      marginLeft: 2, 
      marginTop: 10 
    },
    helpText: { 
      fontSize: 12, 
      marginLeft: 4, 
      marginTop: -4, 
      marginBottom: 6 
    },
    input: { 
      borderWidth: 1, 
      borderColor: colors.border, 
      borderRadius: 6, 
      padding: 12, 
      fontSize: 14, 
      backgroundColor: colors.inputBackground, 
      color: colors.textDark, 
      marginBottom: 6 
    },
    errorText: { 
      color: "#ef4444", 
      fontSize: 12, 
      marginLeft: 4, 
      marginTop: -4, 
      marginBottom: 6 
    },
    next: { 
      paddingVertical: 14, 
      borderRadius: 8, 
      alignItems: "center", 
      marginTop: 18, 
      marginBottom: 30 
    },
    nextText: { 
      color: "#fff", 
      fontWeight: "700" 
    },
    
    // Document Upload Styles
    uploadBox: { 
      backgroundColor: colors.card, 
      borderRadius: 8, 
      padding: 18, 
      marginBottom: 18, 
      borderWidth: 1, 
      borderColor: colors.border 
    },
    uploadButton: { 
      alignItems: "center", 
      marginBottom: 12 
    },
    uploadText: { 
      color: colors.textMuted, 
      fontSize: 13, 
      marginTop: 8,
      marginBottom: 2 
    },
    uploadSubtext: {
      fontSize: 11,
      marginTop: 2,
    },
    documentsContainer: {
      marginTop: 12,
      width: "100%",
    },
    documentsCount: {
      fontSize: 12,
      marginBottom: 8,
      marginLeft: 4,
    },
    documentsList: {
      paddingVertical: 4,
    },
    documentItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.inputBackground,
      borderRadius: 6,
      padding: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    documentInfo: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      marginRight: 8,
    },
    documentDetails: {
      flex: 1,
      marginLeft: 12,
    },
    documentName: {
      fontSize: 13,
      fontWeight: "500",
      marginBottom: 2,
    },
    documentSize: {
      fontSize: 11,
    },
    removeDocumentButton: {
      padding: 4,
    },
    
    // Rules & Terms Styles
    ruleItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 8,
    },
    ruleNumber: {
      width: 30,
      paddingTop: 12,
      alignItems: "center",
    },
    ruleNumberText: {
      fontSize: 14,
      fontWeight: "600",
    },
    ruleInput: {
      flex: 1,
      marginBottom: 0,
      minHeight: 48,
      paddingTop: 12,
      paddingBottom: 12,
    },
    removeRuleButton: {
      padding: 12,
      paddingRight: 0,
    },
    addButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 10,
      marginBottom: 12,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.primary + "10",
    },
    addButtonText: {
      fontSize: 14,
      fontWeight: "600",
      marginLeft: 6,
    },
  });
}