import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { createApplication } from "../../app/lib/api";
import { useRouter } from "expo-router";

export default function Applicationtype() {
  const router = useRouter();
  const [bedspaceId, setBedspaceId] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const payload = { bedspace_id: bedspaceId, cover_letter: coverLetter };
      await createApplication(payload);
      router.push("/Applicationsubmitted");
    } catch (e) {
      console.error(e);
      Alert.alert("Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text>Bedspace ID</Text>
      <TextInput value={bedspaceId} onChangeText={setBedspaceId} style={{ marginBottom: 12 }} />
      <Text>Cover Letter</Text>
      <TextInput value={coverLetter} onChangeText={setCoverLetter} multiline numberOfLines={4} style={{ marginBottom: 12 }} />
      <TouchableOpacity onPress={handleSubmit} disabled={submitting} style={{ padding: 12, backgroundColor: "#1976D2" }}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff", textAlign: "center" }}>Submit</Text>}
      </TouchableOpacity>
    </View>
  );
}
