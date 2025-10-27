import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Colors from "../constants/colors";

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Back!</Text>
        <Text style={styles.subtitle}>
          Log in to continue your hostel search and manage your applications.
        </Text>

        <Text style={styles.fieldLabel}>Username</Text>
        <TextInput
          style={styles.input}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
        />
        
        <Text style={styles.fieldLabel}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

      <View style={styles.rememberRow}>
        <TouchableOpacity
          style={[styles.customCheckbox, { backgroundColor: rememberMe ? Colors.primary : "#fff" }]}
          onPress={() => setRememberMe(!rememberMe)}
        >
          {rememberMe && <MaterialIcons name="check" size={14} color="#fff" />}
        </TouchableOpacity>
        <Text style={styles.rememberText}>Remember me</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/Search")}
      >
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <Text style={styles.footerText}>
        Don’t have an account?{" "}
        <Text
          style={styles.signUp}
          onPress={() => router.push("/Onboarding1")}
        >
          Sign up
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center" },
  subtitle: { fontSize: 14, textAlign: "center", color: Colors.muted, marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: Colors.muted,
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  rememberRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  rememberText: { color: Colors.text },
  button: { backgroundColor: Colors.primary, padding: 14, borderRadius: 8 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  footerText: { textAlign: "center", marginTop: 16 },
  signUp: { color: Colors.primary, fontWeight: "bold" },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 6,
    marginTop: 4,
  },
  customCheckbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderRadius: 4,
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
