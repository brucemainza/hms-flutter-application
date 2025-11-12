import React from "react";
import { Stack } from "expo-router";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { ThemeProvider } from "../contexts/ThemeContext";

export default function Layout() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        {/* SafeAreaView ensures content stays between status bar and navigation bar */}
       
          <Stack screenOptions={{ headerShown: false }} />
        
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
