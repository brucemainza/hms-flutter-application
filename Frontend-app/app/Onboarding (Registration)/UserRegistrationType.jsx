/*
Overview:
- Entry screen for onboarding; lets users choose registration type (tenant/landlord).
- Rendered under global providers from `_layout.jsx` (Auth, Theme, Safe Area).
- Starts the appropriate onboarding flow; routed via Expo Router.
*/

// app/Onboarding (Registration)/UserRegistrationType.jsx
// Here, the user selects what role they are registering for, whether as a Landlord or a Tenant.
import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { useTheme } from "../../contexts/ThemeContext";
import HeaderBack from "../../components/HeaderBack";
            
const OPTIONS = [
   {
    id: "tenant",
    icon: "person-outline",
    title: "Tenant",
    desc: "I'm looking for a hostel/room.",
  },
  {
    id: "landlord",
    icon: "home-outline",
    title: "Landlord",
    desc: "I manage or own one or more hostels.",
  },
];

export default function UserRegistrationType() {
  const router = useRouter();
  const theme = useTheme?.() || { colors: Colors };
  const colors = theme.colors || Colors;
  const [selected, setSelected] = useState(null);

  const styles = useMemo(() => createStyles(colors, selected), [colors, selected]);

  function handleSelect(id) {
    setSelected(id);
  }

  function handleContinue() {
    if (selected === "tenant") {
      router.push("/Onboarding (Registration)/Tenant_Registration/TenantOnboardingLandingPage");
    } else if (selected === "landlord") {
      router.push("/Onboarding (Registration)/Landlord_Registration/LandlordOnboardingLandingPage");
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
         <HeaderBack onPress={() => router.back()} />
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.wrapper}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.textDark }]}>
              Let's get started!
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Choose the option that best describes you to customize your
              experience.
            </Text>
          </View>

          <View style={styles.optionsContainer}>
            {OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.card,
                  selected === option.id && styles.cardSelected,
                  {
                    backgroundColor: selected === option.id 
                      ? colors.primary + "15" 
                      : colors.card,
                    borderColor: selected === option.id 
                      ? colors.primary 
                      : colors.border,
                  },
                ]}
                onPress={() => handleSelect(option.id)}
                activeOpacity={0.7}
              >
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={option.icon}
                    size={32}
                    color={selected === option.id ? colors.primary : colors.textMuted}
                  />
                </View>
                <View style={styles.infoContainer}>
                  <Text
                    style={[
                      styles.cardTitle,
                      { color: colors.textDark },
                    ]}
                  >
                    {option.title}
                  </Text>
                  <Text
                    style={[
                      styles.cardDescription,
                      { color: colors.textMuted },
                    ]}
                  >
                    {option.desc}
                  </Text>
                </View>

                {selected === option.id && (
                  <View style={styles.checkContainer}>
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.continueButton,
              {
                backgroundColor: selected ? colors.primary : colors.border,
              },
            ]}
            disabled={!selected}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors, selected) {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    wrapper: {
      flex: 1,
      padding: 24,
      paddingTop: 150,
    },
    header: {
      marginBottom: 32,
      alignItems: "center",
    },
    title: {
      fontSize: 24,
      fontWeight: "700",
      textAlign: "center",
      marginBottom: 12,
    },
    subtitle: {
      fontSize: 14,
      textAlign: "center",
      lineHeight: 20,
      paddingHorizontal: 8,
    },
    optionsContainer: {
      marginBottom: 24,
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 2,
      borderRadius: 12,
      padding: 20,
      marginBottom: 16,
      minHeight: 100,
    },
    cardSelected: {
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 4,
    },
    iconContainer: {
      marginRight: 16,
    },
    infoContainer: {
      flex: 1,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 4,
    },
    cardDescription: {
      fontSize: 14,
      lineHeight: 20,
    },
    checkContainer: {
      marginLeft: 12,
    },
    continueButton: {
      paddingVertical: 16,
      borderRadius: 8,
      alignItems: "center",
      marginTop: 8,
    },
    continueButtonText: {
      color: selected ? "#fff" : colors.textMuted,
      fontSize: 16,
      fontWeight: "700",
    },
  });
}

