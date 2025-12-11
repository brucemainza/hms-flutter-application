// app/Onboarding/Landlord/LandlordOnboarding2.jsx
import React, { useMemo, useState, useRef } from "react";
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
import * as ImagePicker from "expo-image-picker";
import HeaderBack from "../../../components/HeaderBack";
import ProgressBar from "../../../components/ProgressBar";
import { MaterialIcons, Feather } from "@expo/vector-icons";
import { useTheme } from "../../../contexts/ThemeContext";

export default function LandlordOnboarding2() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();

  const [hostelName, setHostelName] = useState(params.hostelName || "");
  const [hostelAddress, setHostelAddress] = useState(params.hostelAddress || "");
  const [hostelImages, setHostelImages] = useState(params.hostelImages ? JSON.parse(params.hostelImages) : []);
  const [features, setFeatures] = useState(params.features || "");
  const [featureTags, setFeatureTags] = useState(params.featureTags ? JSON.parse(params.featureTags) : []);
  const [currentTag, setCurrentTag] = useState("");
  const [hostelGender, setHostelGender] = useState(params.hostelGender || "");
  const [hostelPrice, setHostelPrice] = useState(params.hostelPrice || "");
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [hostelNameError, setHostelNameError] = useState("");
  const [hostelAddressError, setHostelAddressError] = useState("");
  const [hostelPriceError, setHostelPriceError] = useState("");
  const [maxImagesError, setMaxImagesError] = useState("");

  const featureTagsRef = useRef();

  const hostelGenders = ["Male", "Female", "Co-boarding"];

  const styles = useMemo(() => createStyles(colors), [colors]);

  const MAX_IMAGES = 6;
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

  const pickImage = async () => {
    if (hostelImages.length >= MAX_IMAGES) {
      setMaxImagesError(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      
      // Check file size
      if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
        setMaxImagesError("Image size must be less than 5MB");
        return;
      }

      setHostelImages([...hostelImages, asset.uri]);
      setMaxImagesError("");
    }
  };

  const takePicture = async () => {
    if (hostelImages.length >= MAX_IMAGES) {
      setMaxImagesError(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      
      // Check file size
      if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
        setMaxImagesError("Image size must be less than 5MB");
        return;
      }

      setHostelImages([...hostelImages, asset.uri]);
      setMaxImagesError("");
    }
  };

  const removeImage = (index) => {
    const newImages = hostelImages.filter((_, i) => i !== index);
    setHostelImages(newImages);
    if (newImages.length < MAX_IMAGES) {
      setMaxImagesError("");
    }
  };

  const handleHostelNameChange = (text) => {
    setHostelName(text);
    setHostelNameError(text && text.trim() === "" ? "Hostel name is required" : "");
  };

  const handleHostelAddressChange = (text) => {
    setHostelAddress(text);
    setHostelAddressError(text && text.trim() === "" ? "Hostel address is required" : "");
  };

  const handleHostelPriceChange = (text) => {
    // Allow only numbers
    const digits = text.replace(/[^0-9]/g, "");
    setHostelPrice(digits);
    setHostelPriceError(digits && parseInt(digits) <= 0 ? "Price must be greater than 0" : "");
  };

  const handleAddTag = () => {
    const trimmedTag = currentTag.trim();
    if (trimmedTag && !featureTags.includes(trimmedTag)) {
      setFeatureTags([...featureTags, trimmedTag]);
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setFeatureTags(featureTags.filter(tag => tag !== tagToRemove));
  };

  const isFormValid = () => {
    const hostelNameValid = hostelName && hostelName.trim() !== "";
    const hostelAddressValid = hostelAddress && hostelAddress.trim() !== "";
    const hostelPriceValid = hostelPrice && parseInt(hostelPrice) > 0;
    const hostelGenderValid = hostelGender && hostelGender.trim() !== "";
    
    return hostelNameValid && hostelAddressValid && hostelPriceValid && hostelGenderValid;
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <HeaderBack onPress={() => router.back()} />
        <View style={styles.container}>
          <ProgressBar step={2} total={5} />
          <Text style={styles.header}>Hostel Information</Text>
          <Text style={styles.sub}>
            Tell us about your hostel so we can generate accurate listings and contracts.
          </Text>

          {/* Hostel Name */}
          <Text style={styles.fieldLabel}>Hostel Name</Text>
          <TextInput
            style={[styles.input, hostelNameError && { borderColor: "#ef4444" }]}
            placeholder="e.g. University Heights Hostel"
            placeholderTextColor={colors.placeholder}
            value={hostelName}
            onChangeText={handleHostelNameChange}
          />
          {hostelNameError ? <Text style={styles.errorText}>{hostelNameError}</Text> : null}

          {/* Hostel Address */}
          <Text style={styles.fieldLabel}>Hostel Address</Text>
          <TextInput
            style={[styles.input, hostelAddressError && { borderColor: "#ef4444" }]}
            placeholder="Full physical address including city and area"
            placeholderTextColor={colors.placeholder}
            value={hostelAddress}
            onChangeText={handleHostelAddressChange}
            multiline
            numberOfLines={3}
          />
          {hostelAddressError ? <Text style={styles.errorText}>{hostelAddressError}</Text> : null}

          {/* Hostel Images */}
          <Text style={styles.fieldLabel}>Hostel Images (Max: {MAX_IMAGES})</Text>
          <View style={styles.uploadBox}>
            <TouchableOpacity style={styles.cloudBtn} onPress={pickImage}>
              <Image 
                source={require("../../../assets/cloud-upload.png")} 
                style={styles.cloudIcon} 
                resizeMode="contain" 
              />
              <Text style={styles.uploadText}>Tap to Upload Images</Text>
              <Text style={[styles.uploadSubtext, { color: colors.textMuted }]}>
                Maximum {MAX_IMAGES} images, 5MB each
              </Text>
            </TouchableOpacity>
            <Text style={{ color: colors.textMuted, marginVertical: 6 }}>or</Text>
            <TouchableOpacity style={styles.takeBtn} onPress={takePicture}>
              <Text style={styles.takeBtnText}>Take Photo</Text>
            </TouchableOpacity>
            
            {maxImagesError ? <Text style={styles.errorText}>{maxImagesError}</Text> : null}
            
            {/* Image Preview Grid */}
            {hostelImages.length > 0 && (
              <View style={styles.imagesContainer}>
                <Text style={[styles.imagesCount, { color: colors.textMuted }]}>
                  {hostelImages.length} of {MAX_IMAGES} images
                </Text>
                <FlatList
                  data={hostelImages}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item, index }) => (
                    <View style={styles.imageContainer}>
                      <Image source={{ uri: item }} style={styles.imagePreview} />
                      <TouchableOpacity 
                        style={styles.removeImageButton}
                        onPress={() => removeImage(index)}
                      >
                        <MaterialIcons name="close" size={16} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  )}
                  contentContainerStyle={styles.imagesList}
                />
              </View>
            )}
          </View>

          {/* Hostel Features */}
          <Text style={styles.fieldLabel}>Hostel Features</Text>
          <Text style={[styles.helpText, { color: colors.textMuted, marginBottom: 8 }]}>
            List key features (separate with commas or new lines)
          </Text>
          <TextInput
            style={[styles.input, { minHeight: 80 }]}
            placeholder="e.g. 24/7 security, Study room, Laundry service, Free WiFi, Common kitchen"
            placeholderTextColor={colors.placeholder}
            value={features}
            onChangeText={setFeatures}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Hostel Feature Tags */}
          <Text style={styles.fieldLabel}>Hostel Feature Tags</Text>
          <View style={styles.tagInputContainer}>
            <TextInput
              style={[styles.input, styles.tagInput]}
              placeholder="Type a feature (e.g. Free WiFi, solar) and press enter"
              placeholderTextColor={colors.placeholder}
              value={currentTag}
              onChangeText={setCurrentTag}
              onSubmitEditing={handleAddTag}
              returnKeyType="done"
              ref={featureTagsRef}
            />
            <TouchableOpacity style={styles.addTagButton} onPress={handleAddTag}>
              <Feather name="plus" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {/* Tags Display */}
          {featureTags.length > 0 && (
            <View style={styles.tagsContainer}>
              {featureTags.map((tag, index) => (
                <View key={index} style={[styles.tag, { backgroundColor: colors.primary + "20" }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                  <TouchableOpacity onPress={() => removeTag(tag)} style={styles.removeTagButton}>
                    <MaterialIcons name="close" size={14} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Hostel Gender */}
          <Text style={styles.fieldLabel}>Hostel Gender</Text>
          <TouchableOpacity
            style={[styles.input, styles.inputWithIcon, !hostelGender && { borderColor: "#ef4444" }]}
            onPress={() => setShowGenderDropdown((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Text style={{ color: hostelGender ? colors.textDark : colors.textMuted }}>
              {hostelGender || "Select Hostel Gender"}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={26} color={colors.textMuted} />
          </TouchableOpacity>

          {showGenderDropdown && (
            <View style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {hostelGenders.map((gender) => (
                <TouchableOpacity
                  key={gender}
                  onPress={() => {
                    setHostelGender(gender);
                    setShowGenderDropdown(false);
                  }}
                >
                  <Text style={[styles.dropdownItem, { color: colors.textDark }]}>{gender}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Hostel Price */}
          <Text style={styles.fieldLabel}>Hostel Price (Monthly)</Text>
          <View style={styles.priceContainer}>
            <TextInput
              style={[styles.input, styles.priceInput, hostelPriceError && { borderColor: "#ef4444" }]}
              placeholder="e.g. 1500"
              placeholderTextColor={colors.placeholder}
              value={hostelPrice}
              onChangeText={handleHostelPriceChange}
              keyboardType="numeric"
            />
            <View style={[styles.currencyLabel, { backgroundColor: colors.card }]}>
              <Text style={[styles.currencyText, { color: colors.textDark }]}>ZMW</Text>
            </View>
          </View>
          {hostelPriceError ? <Text style={styles.errorText}>{hostelPriceError}</Text> : null}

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
                hostelName,
                hostelAddress,
                hostelImages: JSON.stringify(hostelImages),
                features,
                featureTags: JSON.stringify(featureTags),
                hostelGender,
                hostelPrice,
              };
              // If coming from review, go back to review; otherwise continue to next step
              if (params.fromReview === "true") {
                router.replace({ pathname: "/Onboarding/Landlord/LandlordOnboarding4", params: nextParams });
              } else {
                router.push({ pathname: "/Onboarding/Landlord/LandlordOnboarding3", params: nextParams });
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
    inputWithIcon: { 
      flexDirection: "row", 
      alignItems: "center", 
      justifyContent: "space-between" 
    },
    dropdown: { 
      borderWidth: 1, 
      borderRadius: 6, 
      zIndex: 10, 
      elevation: 3, 
      marginTop: -6, 
      marginBottom: 12 
    },
    dropdownItem: { 
      padding: 15, 
      fontSize: 14 
    },
    helpText: { 
      fontSize: 12, 
      marginLeft: 4, 
      marginTop: -4, 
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
    
    // Image Upload Styles
    uploadBox: { 
      backgroundColor: colors.card, 
      borderRadius: 8, 
      padding: 18, 
      alignItems: "center", 
      marginBottom: 18, 
      borderWidth: 1, 
      borderColor: colors.border 
    },
    cloudBtn: { 
      alignItems: "center", 
      marginBottom: 4 
    },
    cloudIcon: { 
      width: 36, 
      height: 36, 
      marginBottom: 6, 
      tintColor: colors.textMuted 
    },
    uploadText: { 
      color: colors.textMuted, 
      fontSize: 13, 
      marginBottom: 2 
    },
    uploadSubtext: {
      fontSize: 11,
      marginTop: 2,
    },
    takeBtn: { 
      backgroundColor: colors.primary, 
      borderRadius: 6, 
      paddingVertical: 8, 
      paddingHorizontal: 24, 
      marginTop: 2 
    },
    takeBtnText: { 
      color: "#fff", 
      fontWeight: "700", 
      fontSize: 14 
    },
    imagesContainer: {
      marginTop: 12,
      width: "100%",
    },
    imagesCount: {
      fontSize: 12,
      marginBottom: 8,
      marginLeft: 4,
    },
    imagesList: {
      paddingVertical: 4,
    },
    imageContainer: {
      position: "relative",
      marginRight: 10,
      marginTop: 16
    },
    imagePreview: {
      width: 90,
      height: 70,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.border,
    },
    removeImageButton: {
      position: "absolute",
      top: -8,
      right: -8,
      backgroundColor: "#265a96ff",
      borderRadius: 12,
      width: 24,
      height: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    
    // Tag Styles
    tagInputContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
    },
    tagInput: {
      flex: 1,
      marginBottom: 0,
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
    },
    addTagButton: {
      backgroundColor: colors.primary,
      height: 48,
      width: 48,
      borderTopRightRadius: 6,
      borderBottomRightRadius: 6,
      justifyContent: "center",
      alignItems: "center",
    },
    tagsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginBottom: 12,
    },
    tag: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 16,
      marginRight: 8,
      marginBottom: 8,
    },
    tagText: {
      fontSize: 12,
      fontWeight: "500",
      marginRight: 4,
    },
    removeTagButton: {
      padding: 2,
    },
    
    // Price Styles
    priceContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    priceInput: {
      flex: 1,
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
      marginBottom: 0,
    },
    currencyLabel: {
      height: 48,
      paddingHorizontal: 12,
      justifyContent: "center",
      borderTopRightRadius: 6,
      borderBottomRightRadius: 6,
      borderWidth: 1,
      borderLeftWidth: 0,
      borderColor: colors.border,
    },
    currencyText: {
      fontSize: 14,
      fontWeight: "600",
    },
  });
}