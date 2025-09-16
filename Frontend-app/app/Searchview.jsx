import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import Colors from "../constants/colors";
import BackHeader from "../components/BackHeader";

export default function SearchView() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <BackHeader title="Hostel Details" />

      <Text style={styles.name}>Kalingalinga Bh</Text>
      <Text style={styles.price}>K1,000</Text>
      <Text style={styles.details}>6 bedspaces available • 20 mins from campus</Text>

      <View style={styles.features}>
        <Text>✔ 24 hr Water Supply</Text>
        <Text>✔ Hired Weekday Cleaner</Text>
        <Text>✔ 4 people per room</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => router.push("/applicationtype")}>
        <Text style={styles.buttonText}>Apply</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  name: { fontSize: 20, fontWeight: "bold", marginTop: 12 },
  price: { fontSize: 16, marginVertical: 6 },
  details: { color: Colors.muted, marginBottom: 12 },
  features: { marginBottom: 20 },
  button: { backgroundColor: Colors.primary, padding: 14, borderRadius: 8 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
