import React from "react";
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import Colors from "../constants/colors";
import BottomNav from "../components/BottomNav";

const hostels = [
  { id: "1", name: "Zangalume BH", price: "K1,200", beds: 6 },
  { id: "2", name: "Kalingalinga BH", price: "K1,000", beds: 0 },
  { id: "3", name: "Kalundu BH", price: "K900", beds: 2 },
  { id: "4", name: "Kamloops BH", price: "K1,100", beds: 8 },
];

export default function Search() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <TextInput style={styles.search} placeholder="Search..." />

      <FlatList
        data={hostels}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.price}>{item.price}</Text>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.beds}>{item.beds} bedspaces available</Text>
            <TouchableOpacity
              style={styles.viewButton}
              onPress={() => router.push("/Searchview")}
            >
              <Text style={styles.viewText}>View</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, paddingBottom: 70 },
  search: {
    borderWidth: 1,
    borderColor: Colors.muted,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  card: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.muted,
    borderRadius: 8,
    padding: 12,
    margin: 6,
  },
  price: { fontWeight: "bold", fontSize: 16 },
  name: { marginTop: 4 },
  beds: { fontSize: 12, color: Colors.muted, marginVertical: 4 },
  viewButton: { backgroundColor: Colors.primary, borderRadius: 6, padding: 8, marginTop: 8 },
  viewText: { color: "#fff", textAlign: "center" },
});
