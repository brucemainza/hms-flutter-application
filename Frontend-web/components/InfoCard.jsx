// components/InfoCard.jsx
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import Colors from "../constants/Colors";

export default function InfoCard({ title, lines = [], onEdit = () => {} }) {
  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Image source={require("../assets/favicon.png")} style={styles.avatar} />
      </View>

      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
        {lines.map((l, i) => (
          <Text style={styles.line} key={i}>{l}</Text>
        ))}
      </View>

      <TouchableOpacity style={styles.editWrap} onPress={onEdit}>
        <Text style={styles.editText}>Edit</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#F0F2F4"
  },
  left: { marginRight: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#EEE" },
  center: { flex: 1 },
  title: { fontWeight: "600", color: Colors.textDark, marginBottom: 4 },
  line: { color: Colors.textMuted, fontSize: 13 },
  editWrap: { padding: 8 },
  editText: { color: Colors.primary, fontWeight: "600" }
});
