import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "../constants/colors";

export default function GroupSearch() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="menu" size={24} color={Colors.textDark} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={24} color={Colors.textDark} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput 
          style={styles.search} 
          placeholder="Search..." 
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Contact List */}
        <View style={styles.contactsContainer}>
          {filteredContacts.map((contact) => (
            <View key={contact.id} style={styles.contactItem}>
              <View style={styles.profilePicture}>
                <Ionicons name="images-outline" size={24} color={Colors.textMuted} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => addContact(contact)}
                disabled={isContactSelected(contact.id)}
              >
                <Text style={[
                  styles.addButtonText,
                  isContactSelected(contact.id) && styles.addButtonDisabled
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
            <Text style={styles.selectedTitle}>Selected Contacts</Text>
            <View style={styles.selectedContacts}>
              {selectedContacts.map((contact) => (
                <View key={contact.id} style={styles.selectedContact}>
                  <View style={styles.selectedProfilePicture}>
                    <Ionicons name="images-outline" size={20} color={Colors.textMuted} />
                  </View>
                  <TouchableOpacity 
                    style={styles.removeButton}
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
      <View style={[styles.applyButtonContainer, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity 
          style={[
            styles.applyButton,
            selectedContacts.length === 0 && styles.applyButtonDisabled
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
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.background,
  },
  headerButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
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
    color: Colors.textDark,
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
    borderBottomColor: Colors.border,
  },
  profilePicture: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F3F4F6",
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
    color: Colors.textDark,
    marginBottom: 4,
  },
  contactPhone: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "500",
  },
  addButtonDisabled: {
    color: Colors.textMuted,
  },
  selectedContainer: {
    marginBottom: 20,
  },
  selectedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textDark,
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
    backgroundColor: "#F3F4F6",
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
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  applyButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  applyButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  applyButtonDisabled: {
    backgroundColor: Colors.border,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
