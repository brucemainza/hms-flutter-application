import React, { useState, useMemo } from "react";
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
// keep Colors for fallback/default values
import Colors from "../constants/Colors";
import { useTheme } from "../contexts/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HeaderBack from "../components/HeaderBack";
export default function Login() {
  const router = useRouter();
  const theme = useTheme?.() || { colors: Colors };
  const colors = theme.colors || Colors;
  const insets = useSafeAreaInsets();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // create themed styles so UI adapts to light/dark
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { flex: 1, padding: 20, justifyContent: "center", backgroundColor: colors.background },
        title: { fontSize: 22, fontWeight: "bold", textAlign: "center", color: colors.textDark },
        subtitle: { fontSize: 14, textAlign: "center", color: colors.muted, marginBottom: 20 },
        input: {
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 6,
          padding: 12,
          marginBottom: 12,
          backgroundColor: colors.inputBackground,
          color: colors.textDark,
        },
        rememberRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
        rememberText: { color: colors.textDark },
        button: { backgroundColor: colors.primary, padding: 14, borderRadius: 8 },
        buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
        footerText: { textAlign: "center", marginTop: 16, color: colors.textMuted },
        signUp: { color: colors.primary, fontWeight: "bold" },
        landlordText: { textAlign: "center", marginTop: 12, color: colors.textMuted },
        landlordLink: { color: colors.primary, fontWeight: "bold" },
        fieldLabel: {
          fontSize: 14,
          fontWeight: "600",
          color: colors.textDark,
          marginBottom: 6,
          marginTop: 4,
        },
        customCheckbox: {
          width: 20,
          height: 20,
          borderWidth: 2,
          borderColor: colors.primary,
          borderRadius: 4,
          marginRight: 8,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: rememberMe ? colors.primary : colors.background,
        },
        inputContainer: {
          position: "relative",
          flexDirection: "row",
          alignItems: "center",
        },
        passwordInput: {
          flex: 1,
          paddingRight: 45,
        },
        eyeIcon: {
          position: "absolute",
          right: 5,
          padding: 3,
          top: 10,
        },
        headerContainer: {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          // nudge the back button a bit closer to the top while keeping safe-area
          paddingTop: Math.max(insets.top - 100, 4),
        },
      }),
    [colors, rememberMe, insets.top]
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <HeaderBack onPress={() => router.replace("/")} close />
      </View>
      <Text style={styles.title}>Welcome Back!</Text>
      <Text style={styles.subtitle}>
        Log in to continue your hostel search and manage your applications.
      </Text>

      <Text style={styles.fieldLabel}>Username</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor={colors.placeholder}
        value={username}
        onChangeText={setUsername}
      />
      
      <Text style={styles.fieldLabel}>Password</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, styles.passwordInput]}
          placeholder="Password"
          placeholderTextColor={colors.placeholder}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowPassword(!showPassword)}
        >
          <MaterialIcons
            name={showPassword ? "visibility" : "visibility-off"}
            size={22}
            color={colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.rememberRow}>
        <TouchableOpacity
          style={styles.customCheckbox}
          onPress={() => setRememberMe(!rememberMe)}
        >
          {rememberMe && <MaterialIcons name="check" size={14} color="#fff" />}
        </TouchableOpacity>
        <Text style={styles.rememberText}>Remember me</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/(tenant)/Home")}
      >
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <Text style={styles.footerText}>
        Don't have an account?{" "}
        <Text
          style={styles.signUp}
          onPress={() => router.push("/Usertype")}
        >
          Sign up
        </Text>
      </Text>

      <Text style={styles.landlordText}>
        <Text
          style={styles.landlordLink}
          onPress={() => router.push("/(super_admin)/Home")}
        >
          landlord login
        </Text>
      </Text>
    </View>
  );
}
