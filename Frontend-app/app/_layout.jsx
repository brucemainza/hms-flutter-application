import React, { useEffect, useState } from "react";
import { StyleSheet, Platform, KeyboardAvoidingView, View, Keyboard, StatusBar as RNStatusBar, AppState } from "react-native";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as NavigationBar from "expo-navigation-bar";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";
import { AuthProvider } from "../contexts/AuthContext";

// Overview:
// - App-wide layout wrapper for screens managed by Expo Router.
// - Provides `AuthProvider`, `ThemeProvider`, and `SafeAreaProvider` so all routes share auth/state and safe area.
// - Sets a theme-aware `StatusBar` and adjusts Android navigation bar button style.
// - Disables route transition animations for snappier, consistent navigation.
// - Uses `KeyboardAvoidingView` to reduce keyboard overlap (padding on iOS).

function LayoutContent() {
  const { isDarkMode, colors } = useTheme();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Set navigation bar theme on Android
  useEffect(() => {
    // Update Android nav bar button style on mount/theme changes and when app becomes active
    const updateNavigationBar = async () => {
      if (Platform.OS === "android") {
        try {
          // Only set button style (background color causes warnings with edge-to-edge)
          await NavigationBar.setButtonStyleAsync(isDarkMode ? "light" : "dark");
          
          console.log("✅ Navigation bar button style updated:", isDarkMode ? "light" : "dark");
        } catch (error) {
          console.log("❌ Failed to update navigation bar:", error);
        }
      }
    };
    
    // Update immediately on mount and when theme changes
    updateNavigationBar();
    
    // Also update when app comes to foreground
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        updateNavigationBar();
      }
    });
    
    return () => {
      subscription?.remove();
    };
  }, [isDarkMode]);

  useEffect(() => {
    // Track keyboard visibility (useful for future UI adjustments)
    const showSub = Keyboard.addListener("keyboardDidShow", () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <View style={[styles.wrapper, { backgroundColor: colors.background }]}>
      {/* Theme-aware, translucent status bar for edge-to-edge layouts */}
      <StatusBar
        style={isDarkMode ? "light" : "dark"}
        translucent={true}
        backgroundColor="transparent"
      />
      {/* Prevent keyboard from overlapping content; iOS uses padding behavior */}
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Router stack: headers hidden, animations disabled, themed background */}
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
  // Provide global Auth and Theme contexts, plus Safe Area handling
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