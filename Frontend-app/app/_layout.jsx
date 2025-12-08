import React, { useEffect, useState } from "react";
import { StyleSheet, Platform, KeyboardAvoidingView, View, Keyboard } from "react-native";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";
import { AuthProvider } from "../contexts/AuthContext";

function LayoutContent() {
  const { isDarkMode, colors } = useTheme();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <View style={[styles.wrapper, { backgroundColor: colors.background }]}>
      <StatusBar
        style={isDarkMode ? "light" : "dark"}
        translucent={false}
      />
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: [styles.stackContent, { backgroundColor: colors.background }],
            // Disable all animations and transitions
            animation: "none",
            animationDuration: 0,
            // Disable gesture animations too
            gestureEnabled: false,
            // Ensure no other animations interfere
            cardStyleInterpolator: () => ({}),
            transitionSpec: {
              open: { animation: "timing", config: { duration: 1 } },
              close: { animation: "timing", config: { duration: 1 } },
            },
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