// app/(super_admin)/Contracts.jsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { getContractTemplates, createContract } from "../../app/lib/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import LandlordBottomNav from "../../components/LandlordBottomNav";

export default function Contracts() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await getContractTemplates();
      setTemplates(res.data);
    } catch (e) {
      console.error(e);
      Alert.alert("Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContract = async (templateId) => {
    try {
      setCreating(true);
      const payload = { template_id: templateId, tenant_id: 1, bedspace_id: 1 }; // adjust as needed
      await createContract(payload);
      Alert.alert("Contract created");
    } catch (e) {
      Alert.alert("Failed to create contract");
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{ paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" }}>
        <Text style={{ fontSize: 24, fontWeight: "700", color: colors.textDark }}>Contract Templates</Text>
      </View>

      {/* Template List */}
      <FlatList
        data={templates}
        keyExtractor={(t) => t.id?.toString()}
        renderItem={({ item }) => (
          <View style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{ fontSize: 16, color: colors.textDark }}>{item.name}</Text>
            <TouchableOpacity
              onPress={() => handleCreateContract(item.id)}
              disabled={creating}
              style={{
                marginTop: 8,
                padding: 8,
                backgroundColor: colors.primary,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>Use Template</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      />

      <LandlordBottomNav />
    </View>
  );
}

