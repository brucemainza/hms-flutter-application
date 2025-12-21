import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
// keep Colors for fallback/default values
import Colors from "../constants/Colors";
import * as SecureStore from "expo-secure-store";
import { useTheme } from "../contexts/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import HeaderBack from "../components/HeaderBack";
import { loginRequest, getProfile } from "./lib/api";

export default function Login() {
  const router = useRouter();
  const theme = useTheme?.() || { colors: Colors };
  const colors = theme.colors || Colors;
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load saved credential if present
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const stored = await SecureStore.getItemAsync("rememberedCredentials");
        if (mounted && stored) {
          try {
            const parsed = JSON.parse(stored);
            console.log("📱 Loaded remembered credentials:", { email: parsed?.email, hasPassword: !!parsed?.password });
            if (parsed?.email) setEmail(parsed.email);
            // Do not prefill password for security; sanitize stored data if needed
            if (parsed?.password) {
              console.log("🔒 Ignoring stored password (not prefilling).");
              try {
                await SecureStore.setItemAsync(
                  "rememberedCredentials",
                  JSON.stringify({ email: parsed.email })
                );
                console.log("🧹 Sanitized remembered credentials to store email only.");
              } catch (err) {
                console.log("⚠️ Failed to sanitize remembered credentials:", err);
              }
            }
            setRememberMe(true);
          } catch (e) {
            console.log("⚠️ Failed to parse remembered credentials:", e);
          }
        } else {
          console.log("ℹ️ No remembered credentials found");
        }
      } catch (e) {
        console.log("❌ Error loading remembered credentials:", e);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Handle tenant login with backend authentication
  const handleLogin = async () => {
    console.log("🔐 LOGIN ATTEMPT");
    console.log("Email:", email);
    console.log("Password length:", password?.length || 0);
    console.log("Remember me:", rememberMe);

    // Basic validation
    if (!email || !password) {
      console.log("❌ Validation failed: Missing credentials");
      Alert.alert("Error: Missing Information", "Please enter both your email address and password to continue.");
      return;
    }

    try {
      setIsLoading(true);
      console.log("📤 Sending login request to backend...");
      console.log("Payload:", { email, password: "***hidden***" });

      // Call the backend login API (backend expects 'username' field, but we pass email)
      const response = await loginRequest(email, password);
      
      console.log("✅ Login successful!");
      console.log("Response data:", {
        hasAccess: !!response.access,
        hasRefresh: !!response.refresh,
        accessTokenLength: response.access?.length || 0,
        refreshTokenLength: response.refresh?.length || 0,
      });

      // Fetch user profile to get role information
      const profileRes = await getProfile();
      const userRole = profileRes.data?.role;
      console.log("🎯 User role from profile:", userRole);
      console.log("Full profile data:", profileRes.data);

      // Role MUST be defined before routing
      if (userRole === undefined || userRole === null || userRole === "") {
        console.log("❌ Role is undefined - cannot determine user type");
        Alert.alert("Error", "Unable to determine user role. Please try logging in again.");
        await SecureStore.deleteItemAsync("accessToken");
        await SecureStore.deleteItemAsync("refreshToken");
        setIsLoading(false);
        return;
      }

      // Handle remember me functionality (store email only, never password)
      try {
        if (rememberMe) {
          const payload = JSON.stringify({ email });
          await SecureStore.setItemAsync("rememberedCredentials", payload);
          console.log("💾 Saved email for remember me (password not stored)");
        } else {
          await SecureStore.deleteItemAsync("rememberedCredentials");
          console.log("🗑️ Removed remembered credentials");
        }
      } catch (e) {
        console.log("⚠️ Error handling remember me:", e);
      }

      // Route based on user role - only student and superAdmin are valid
      if (userRole === "SuperAdmin") {
        console.log("🏠 Navigating to Super Admin Home...");
        router.replace("/(super_admin)/Home");
      } else if (userRole === "student") {
        console.log("🏠 Navigating to Tenant Home...");
        router.replace("/(tenant)/Home");
      } else {
        console.log("❌ Unknown role:", userRole);
        Alert.alert("Error", `Unknown user role: ${userRole}`);
        await SecureStore.deleteItemAsync("accessToken");
        await SecureStore.deleteItemAsync("refreshToken");
        setIsLoading(false);
        return;
      }

      } catch (error) {
      console.log("❌ LOGIN FAILED");
      console.log("Error object:", error);
      console.log("Error message:", error.message);
      console.log("Error response:", error.response?.data);
      console.log("Error status:", error.response?.status);

      let errorMessage = "Login failed. Please try again.";
      const data = error.response?.data;
      if (error.response?.status === 401) {
        errorMessage = "Invalid email or password";
      } else if (data && typeof data === "object") {
        const firstKey = Object.keys(data)[0];
        const firstVal = data[firstKey];
        if (Array.isArray(firstVal) && firstVal.length) {
          errorMessage = `${firstKey}: ${firstVal[0]}`;
        } else if (typeof firstVal === "string") {
          errorMessage = `${firstKey}: ${firstVal}`;
        } else if (data.detail) {
          errorMessage = data.detail;
        } else if (data.error) {
          errorMessage = data.error;
        }
      } else if (typeof data === "string") {
        errorMessage = data;
      } else if (error.message) {
        errorMessage = error.message;
      }

      console.log("Displaying error:", errorMessage);
      Alert.alert("Login Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // create themed styles so UI adapts to light/dark
  const styles = useMemo(
    () =>
      StyleSheet.create({
        // push the screen content down a bit so header/back doesn't overlap
        container: { flex: 1, padding: 20, justifyContent: "flex-start", paddingTop: 210, backgroundColor: colors.background },
        title: { fontSize: 22, fontWeight: "bold", textAlign: "center", color: colors.textDark },
        subtitle: { fontSize: 14, textAlign: "center", color: colors.muted, marginBottom: 30 },
        input: {
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 6,
          padding: 12,
          marginBottom: 15,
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
          fontSize: 15,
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
          right: 10,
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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" style={{ backgroundColor: colors.background }}>
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <HeaderBack onPress={() => router.replace("/")} close />
          </View>
          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>
            Log in to continue your hostel search and manage your applications.
          </Text>

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={colors.placeholder}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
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
            <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
              <TouchableOpacity
                style={styles.customCheckbox}
                onPress={() => setRememberMe(!rememberMe)}
              >
                {rememberMe && <MaterialIcons name="check" size={14} color="#fff" />}
              </TouchableOpacity>
              <Text style={styles.rememberText}>Remember me</Text>
            </View>
            <TouchableOpacity onPress={() => router.push("/PasswordReset")}>
              <Text style={[styles.rememberText, { color: colors.primary, fontWeight: "600" }]}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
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
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
