import React from "react";
import { StyleSheet, Platform, KeyboardAvoidingView, View } from "react-native";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";
import { AuthProvider } from "../contexts/AuthContext";

function LayoutContent() {
  const { isDarkMode } = useTheme();

  return (
    <View style={styles.wrapper}>
      <StatusBar
        style={isDarkMode ? "light" : "dark"}
        translucent={Platform.OS === "android"}
      />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: styles.stackContent,
            animation: "default",
          }}
        />
      </KeyboardAvoidingView>
    </View>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <SafeAreaProvider>
          <LayoutContent />
        </SafeAreaProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  container: {
    flex: 1,
    width: "100%",
  },
  stackContent: {
    flex: 1,
  },
});
