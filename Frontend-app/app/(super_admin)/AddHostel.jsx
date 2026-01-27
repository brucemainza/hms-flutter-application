/*
Overview:
- Super admin screen for adding a new hostel.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Handles UI and actions to create hostel records; routed via Expo Router.
*/

// app/(super_admin)/AddHostel.jsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { useTheme } from "../../contexts/ThemeContext";
import { createHostelBlock } from "../../services/api"; 

const GENDER_OPTIONS = ["Male", "Female", "Co-boarding"];
const GENDER_MAPPING = {
  "Male": "male",
  "Female": "female",
  "Co-boarding": "co",
};

// FIX: SectionCard moved OUTSIDE the main component to prevent re-rendering issues
const SectionCard = ({ title, icon, children, colors }) => (
  <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <View style={styles.cardHeader}>
      <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={[styles.cardTitle, { color: colors.textDark }]}>{title}</Text>
    </View>
    {children}
  </View>
);

export default function AddHostel() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  
  // --- State Management ---
  const [loading, setLoading] = useState(false);
  const [genderDropdownOpen, setGenderDropdownOpen] = useState(false);

  // Basic Info
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    bedspace_price: "",
    room_count: "",
    total_bedspaces: "",
    gender_policy: "",
    caretaker_name: "",
    caretaker_phone: "",
    hostel_features: "",
  });

  // Dynamic Lists & Media
  const [hostel_images, setHostelImages] = useState([]);
  const [hostel_features_tags, setHostelFeaturesTags] = useState([]);
  const [currentTag, setCurrentTag] = useState("");
  const [proof_of_ownership, setProofOfOwnership] = useState([]);
  const [rules, setRules] = useState([""]); 
  const [hostel_terms, setHostelTerms] = useState([""]); 

  // --- Handlers ---

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhoneChange = (text) => {
    // Only allow digits and limit to 10
    const digits = text.replace(/\D/g, '').slice(0, 10);
    handleInputChange('caretaker_phone', digits);
  };

  const pickImage = async () => {
    if (hostel_images.length >= 6) return Alert.alert("Limit Reached", "Max 6 images allowed.");
    
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setHostelImages([...hostel_images, result.assets[0].uri]);
    }
  };

  const pickDocument = async () => {
    if (proof_of_ownership.length >= 3) return Alert.alert("Limit Reached", "Max 3 documents allowed.");

    try {
      let result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets) {
        setProofOfOwnership([...proof_of_ownership, result.assets[0]]);
      }
    } catch (err) {
      console.log("Doc picker error", err);
    }
  };

  const addTag = () => {
    if (currentTag.trim()) {
      if (!hostel_features_tags.includes(currentTag.trim())) {
        setHostelFeaturesTags([...hostel_features_tags, currentTag.trim()]);
      }
      setCurrentTag("");
    }
  };

  const updateListItem = (setter, list, index, text) => {
    const newList = [...list];
    newList[index] = text;
    setter(newList);
  };

  const addListItem = (setter, list) => setter([...list, ""]);
  
  const removeListItem = (setter, list, index) => {
    if (list.length > 1) {
      const newList = list.filter((_, i) => i !== index);
      setter(newList);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.location || !formData.room_count || !formData.total_bedspaces || !formData.bedspace_price || hostel_images.length === 0) {
      return Alert.alert("Missing Info", "Please fill in all required fields and add at least one image.");
    }

    setLoading(true);
    try {
      // Construct FormData for multipart file upload
      const fd = new FormData();

      // Add string fields with correct database field names
      fd.append("name", formData.name);
      fd.append("location", formData.location);
      fd.append("room_count", parseInt(formData.room_count, 10));
      fd.append("total_bedspaces", parseInt(formData.total_bedspaces, 10));
      // Available bedspaces initially equals total bedspaces for new hostels
      fd.append("available_bedspaces", parseInt(formData.total_bedspaces, 10));
      fd.append("bedspace_price", parseFloat(formData.bedspace_price));
      if (formData.gender_policy) fd.append("gender_policy", GENDER_MAPPING[formData.gender_policy]);
      if (formData.hostel_features) fd.append("hostel_features", formData.hostel_features);
      if (formData.caretaker_name) fd.append("caretaker_name", formData.caretaker_name);
      if (formData.caretaker_phone) fd.append("caretaker_phone", formData.caretaker_phone);

      // Add array fields as JSON
      if (hostel_features_tags.length > 0) {
        // Backend expects key "hostel_feature_tags" (singular "feature")
        fd.append("hostel_feature_tags", JSON.stringify(hostel_features_tags));
      }
      const filteredRules = rules.filter(r => r.trim() !== "");
      if (filteredRules.length > 0) {
        fd.append("rules", JSON.stringify(filteredRules));
      }
      const filteredTerms = hostel_terms.filter(t => t.trim() !== "");
      if (filteredTerms.length > 0) {
        fd.append("hostel_terms", JSON.stringify(filteredTerms));
      }

      // Add hostel images as JSON (store file paths/URIs)
      if (hostel_images.length > 0) {
        fd.append("hostel_images", JSON.stringify(hostel_images));
      }

      // Add proof of ownership documents
      proof_of_ownership.forEach((doc, index) => {
        fd.append("proof_of_ownership", {
          uri: doc.uri,
          name: doc.name,
          type: doc.mimeType || 'application/octet-stream',
        });
      });

      console.log("Submitting hostel block with FormData...");
      const res = await createHostelBlock(fd);
      
      setLoading(false);
      Alert.alert("Success", "Hostel created successfully!", [
        { text: "OK", onPress: () => router.back() }
      ]);
    } catch (error) {
      setLoading(false);
      console.error("Hostel creation error:", error.response?.data || error.message);
      Alert.alert(
        "Error", 
        error.response?.data?.detail || error.message || "Failed to create hostel."
      );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>Management</Text>
          <Text style={[styles.headerTitle, { color: colors.textDark }]}>Add Hostel</Text>
        </View>
        <TouchableOpacity 
          style={[styles.closeBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled" // FIX: Allows tapping buttons while keyboard is open
        >
          
          {/* 1. Basic Information */}
          <SectionCard title="Basic Information" icon="business-outline" colors={colors}>
            <Text style={[styles.label, { color: colors.textDark }]}>Hostel Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
              placeholder="e.g. University Heights"
              placeholderTextColor={colors.textMuted}
              value={formData.name}
              onChangeText={(t) => handleInputChange('name', t)}
            />

            <Text style={[styles.label, { color: colors.textDark }]}>Location</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
              placeholder="Full physical address"
              placeholderTextColor={colors.textMuted}
              value={formData.location}
              onChangeText={(t) => handleInputChange('location', t)}
              multiline={true}
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={[styles.label, { color: colors.textDark }]}>Bedspace Price (K)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
                  placeholder="1500"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textMuted}
                  value={formData.bedspace_price}
                  onChangeText={(t) => handleInputChange('bedspace_price', t)}
                />
              </View>
              
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.textDark }]}>Room Count</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
                  placeholder="5"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textMuted}
                  value={formData.room_count}
                  onChangeText={(t) => handleInputChange('room_count', t)}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: colors.textDark }]}>Total Bedspaces</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
              placeholder="20"
              keyboardType="numeric"
              placeholderTextColor={colors.textMuted}
              value={formData.total_bedspaces}
              onChangeText={(t) => handleInputChange('total_bedspaces', t)}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.textDark }]}>Gender Policy</Text>
                <TouchableOpacity
                  style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, justifyContent: 'center' }]}
                  onPress={() => setGenderDropdownOpen(!genderDropdownOpen)}
                >
                  <Text style={{ color: formData.gender_policy ? colors.textDark : colors.textMuted }}>
                    {formData.gender_policy || "Select"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {genderDropdownOpen && (
              <View style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {GENDER_OPTIONS.map((opt) => (
                  <TouchableOpacity 
                    key={opt} 
                    style={styles.dropdownItem}
                    onPress={() => {
                      handleInputChange('gender_policy', opt);
                      setGenderDropdownOpen(false);
                    }}
                  >
                    <Text style={{ color: colors.textDark }}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </SectionCard>

          {/* 2. Visuals & Media */}
          <SectionCard title="Visuals" icon="images-outline" colors={colors}>
            <Text style={[styles.helperText, { color: colors.textMuted }]}>
              Add up to 6 high-quality images (min of 5 images).
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
              <TouchableOpacity 
                style={[styles.addImageBtn, { borderColor: colors.primary, backgroundColor: colors.primary + '10' }]}
                onPress={pickImage}
              >
                <Ionicons name="add" size={30} color={colors.primary} />
                <Text style={[styles.addMediaText, { color: colors.primary }]}>Add Photo</Text>
              </TouchableOpacity>
              
              {hostel_images.map((uri, index) => (
                <View key={index} style={styles.imageWrapper}>
                  <Image source={{ uri }} style={styles.imageThumbnail} />
                  <TouchableOpacity 
                    style={styles.removeImageBtn}
                    onPress={() => {
                      const newImages = hostel_images.filter((_, i) => i !== index);
                      setHostelImages(newImages);
                    }}
                  >
                    <Ionicons name="close" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </SectionCard>

          {/* 3. Details & Features */}
          <SectionCard title="Details & Features" icon="list-outline" colors={colors}>
             <Text style={[styles.label, { color: colors.textDark }]}>Amenities (Tags)</Text>
             <View style={styles.tagInputWrapper}>
               <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
                  placeholder="e.g. WiFi, Solar, Security"
                  placeholderTextColor={colors.textMuted}
                  value={currentTag}
                  onChangeText={setCurrentTag}
                  onSubmitEditing={addTag}
               />
               <TouchableOpacity style={[styles.addTagBtn, { backgroundColor: colors.primary }]} onPress={addTag}>
                 <Ionicons name="add" size={24} color="#fff" />
               </TouchableOpacity>
             </View>
             
             <View style={styles.tagsContainer}>
               {hostel_features_tags.map((tag, i) => (
                 <TouchableOpacity key={i} onPress={() => setHostelFeaturesTags(hostel_features_tags.filter(t => t !== tag))}>
                   <View style={[styles.tagPill, { backgroundColor: colors.primary + '15' }]}>
                     <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                     <Ionicons name="close" size={14} color={colors.primary} />
                   </View>
                 </TouchableOpacity>
               ))}
             </View>

             <Text style={[styles.label, { color: colors.textDark, marginTop: 15 }]}>Description</Text>
             <TextInput
                style={[styles.input, { height: 80, backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark, textAlignVertical: 'top' }]}
                placeholder="Describe the hostel atmosphere, location benefits, etc."
                placeholderTextColor={colors.textMuted}
                multiline
                value={formData.hostel_features}
                onChangeText={(t) => handleInputChange('hostel_features', t)}
             />

             <View style={styles.row}>
               <View style={{ flex: 1, marginRight: 10 }}>
                 <Text style={[styles.label, { color: colors.textDark }]}>Caretaker Name</Text>
                 <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
                    value={formData.caretaker_name}
                    onChangeText={(t) => handleInputChange('caretaker_name', t)}
                 />
               </View>
               <View style={{ flex: 1 }}>
                 <Text style={[styles.label, { color: colors.textDark }]}>Caretaker Phone</Text>
                 <TextInput
                    style={[styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
                    keyboardType="phone-pad"
                    placeholder="0971234567"
                    placeholderTextColor={colors.textMuted}
                    value={formData.caretaker_phone}
                    onChangeText={handlePhoneChange}
                    maxLength={10}
                 />
               </View>
             </View>
          </SectionCard>

          {/* 4. Rules & Terms */}
          <SectionCard title="Rules & Policies" icon="document-text-outline" colors={colors}>
            <Text style={[styles.subHeader, { color: colors.textDark }]}>Hostel Rules</Text>
            {rules.map((rule, i) => (
              <View key={i} style={styles.listItemRow}>
                <Text style={[styles.listIndex, { color: colors.textMuted }]}>{i + 1}.</Text>
                <TextInput
                  style={[styles.listInput, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
                  placeholder="Enter rule..."
                  placeholderTextColor={colors.textMuted}
                  value={rule}
                  onChangeText={(t) => updateListItem(setRules, rules, i, t)}
                />
                {rules.length > 1 && (
                  <TouchableOpacity onPress={() => removeListItem(setRules, rules, i)}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <TouchableOpacity onPress={() => addListItem(setRules, rules)}>
              <Text style={[styles.addLink, { color: colors.primary }]}>+ Add Rule</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <Text style={[styles.subHeader, { color: colors.textDark }]}>Terms & Conditions</Text>
            {hostel_terms.map((term, i) => (
              <View key={i} style={styles.listItemRow}>
                <Text style={[styles.listIndex, { color: colors.textMuted }]}>{i + 1}.</Text>
                <TextInput
                  style={[styles.listInput, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.textDark }]}
                  placeholder="Enter term..."
                  placeholderTextColor={colors.textMuted}
                  value={term}
                  onChangeText={(t) => updateListItem(setHostelTerms, hostel_terms, i, t)}
                />
                 {hostel_terms.length > 1 && (
                  <TouchableOpacity onPress={() => removeListItem(setHostelTerms, hostel_terms, i)}>
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <TouchableOpacity onPress={() => addListItem(setHostelTerms, hostel_terms)}>
              <Text style={[styles.addLink, { color: colors.primary }]}>+ Add Term</Text>
            </TouchableOpacity>
          </SectionCard>

          {/* 5. Verification */}
          <SectionCard title="Proof of Ownership" icon="shield-checkmark-outline" colors={colors}>
             <Text style={[styles.helperText, { color: colors.textMuted }]}>
               Upload Title Deeds or Certifications (PDF/Image). Max 3.
             </Text>
             
             {proof_of_ownership.map((doc, i) => (
               <View key={i} style={[styles.docItem, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                 <Ionicons name="document-attach-outline" size={20} color={colors.textDark} />
                 <Text style={[styles.docName, { color: colors.textDark }]} numberOfLines={1}>
                   {doc.name}
                 </Text>
                 <TouchableOpacity onPress={() => setProofOfOwnership(proof_of_ownership.filter((_, idx) => idx !== i))}>
                   <Ionicons name="close" size={20} color="#ef4444" />
                 </TouchableOpacity>
               </View>
             ))}

             <TouchableOpacity 
               style={[styles.uploadBtn, { borderColor: colors.border }]} 
               onPress={pickDocument}
             >
               <Ionicons name="cloud-upload-outline" size={24} color={colors.textMuted} />
               <Text style={[styles.uploadText, { color: colors.textMuted }]}>Select Document</Text>
             </TouchableOpacity>
          </SectionCard>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>Create Hostel</Text>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerSubtitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  closeBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  
  scrollContent: { paddingHorizontal: 20, paddingBottom: 50 },
  
  card: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 12 },
  iconBox: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  row: { flexDirection: 'row' },
  
  dropdown: {
    position: 'absolute',
    top: 330,
    right: 0,
    width: '48%',
    borderWidth: 1,
    borderRadius: 12,
    zIndex: 10,
    padding: 5,
  },
  dropdownItem: { padding: 12 },

  // Images
  helperText: { fontSize: 13, marginBottom: 12 },
  imageScroll: { flexDirection: 'row', gap: 10 },
  addImageBtn: {
    width: 80,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 10,
  },
  addMediaText: { fontSize: 10, fontWeight: '700', marginTop: 4 },
  imageWrapper: { position: 'relative', marginRight: 10, marginTop: 10 },
  imageThumbnail: { width: 100, height: 80, borderRadius: 12 },
  removeImageBtn: { position: 'absolute', top: -8, right: -8, backgroundColor: '#265a96ff', borderRadius: 20, width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },

  // Tags
  tagInputWrapper: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  addTagBtn: { width: 50, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tagPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  tagText: { fontSize: 12, fontWeight: '600' },

  // Lists
  subHeader: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  listItemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  listIndex: { width: 20, fontSize: 14, fontWeight: '600' },
  listInput: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  addLink: { fontSize: 14, fontWeight: '700', marginTop: 5, marginBottom: 10 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 15 },

  // Docs
  docItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8, gap: 10 },
  docName: { flex: 1, fontSize: 13 },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: 8,
    marginTop: 10
  },
  uploadText: { fontSize: 14, fontWeight: '600' },

  submitBtn: {
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }
  },
  submitText: { color: '#fff', fontSize: 18, fontWeight: '800' },
});