/*
Overview:
- Tenant screen for searching and joining groups.
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Provides search/filter and join actions; routed via Expo Router.
FEATURE WILL BE IMPLEMENTED IN A LATER ITERATION OF THE SYSTEM..
*/

import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";

export default function GroupSearch() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [searchText, setSearchText] = useState("");

  const contacts = [
    { id: "1", name: "Chipo Mwansa", phone: "+260 955 876 543" },
    { id: "2", name: "Liseli Phiri", phone: "+260 972 135 790" },
    { id: "3", name: "Mutinta Banda", phone: "+260 977 654 321" },
    { id: "4", name: "Luyando Mulenga", phone: "+260 965 432 198" },
  ];

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchText.toLowerCase()) ||
    contact.phone.includes(searchText)
  );

  const addContact = (contact) => {
    if (!selectedContacts.find(c => c.id === contact.id)) {
      setSelectedContacts([...selectedContacts, contact]);
    }
  };

  const removeContact = (contactId) => {
    setSelectedContacts(selectedContacts.filter(c => c.id !== contactId));
  };

  const isContactSelected = (contactId) => {
    return selectedContacts.some(c => c.id === contactId);
  };

  const handleApplyAsGroup = () => {
    // Navigate to group application form
    router.push("/Groupconfirmationpage");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="menu" size={24} color={colors.textDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
        <TextInput 
          style={[styles.search, { color: colors.textDark }]} 
          placeholder="Search..." 
          placeholderTextColor={colors.placeholder}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Contact List */}
        <View style={styles.contactsContainer}>
          {filteredContacts.map((contact) => (
            <View key={contact.id} style={[styles.contactItem, { borderBottomColor: colors.border }]}>
              <View style={[styles.profilePicture, { backgroundColor: colors.inputBackground }]}>
                <Ionicons name="images-outline" size={24} color={colors.textMuted} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={[styles.contactName, { color: colors.textDark }]}>{contact.name}</Text>
                <Text style={[styles.contactPhone, { color: colors.textMuted }]}>{contact.phone}</Text>
              </View>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => addContact(contact)}
                disabled={isContactSelected(contact.id)}
              >
                <Text style={[
                  styles.addButtonText,
                  { color: isContactSelected(contact.id) ? colors.textMuted : colors.primary }
                ]}>
                  {isContactSelected(contact.id) ? "Added" : "Add"}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Selected Contacts */}
        {selectedContacts.length > 0 && (
          <View style={styles.selectedContainer}>
            <Text style={[styles.selectedTitle, { color: colors.textDark }]}>Selected Contacts</Text>
            <View style={styles.selectedContacts}>
              {selectedContacts.map((contact) => (
                <View key={contact.id} style={styles.selectedContact}>
                  <View style={[styles.selectedProfilePicture, { backgroundColor: colors.inputBackground }]}>
                    <Ionicons name="images-outline" size={20} color={colors.textMuted} />
                  </View>
                  <TouchableOpacity 
                    style={[styles.removeButton, { backgroundColor: colors.primary }]}
                    onPress={() => removeContact(contact.id)}
                  >
                    <Ionicons name="close" size={12} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Apply Button */}
      <View style={[styles.applyButtonContainer, { paddingBottom: insets.bottom + 12, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={[
            styles.applyButton,
            { backgroundColor: selectedContacts.length === 0 ? colors.border : colors.primary }
          ]}
          onPress={handleApplyAsGroup}
          disabled={selectedContacts.length === 0}
        >
          <Text style={styles.applyButtonText}>Apply as a Group</Text>
        </TouchableOpacity>
      </View>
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
    paddingVertical: 12,
  },
  headerButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  search: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  contactsContainer: {
    marginBottom: 20,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  profilePicture: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  contactPhone: {
    fontSize: 14,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  selectedContainer: {
    marginBottom: 20,
  },
  selectedTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  selectedContacts: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  selectedContact: {
    marginRight: 12,
    marginBottom: 12,
    position: "relative",
  },
  selectedProfilePicture: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  removeButton: {
    position: "absolute",
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  applyButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  applyButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
