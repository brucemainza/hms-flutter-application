// app/Onboarding/Landlord/LandlordOnboardingCongrats.jsx
import React, { useMemo, useEffect, useState, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import { useTheme } from "../../../contexts/ThemeContext";
import { loginRequest } from "../../../app/lib/api";
import { useAuth } from "../../../contexts/AuthContext";

export default function LandlordOnboardingCongrats() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { refreshProfile } = useAuth();

  const [statusMessage, setStatusMessage] = useState("");
  const [autoLoggingIn, setAutoLoggingIn] = useState(false);
  const [profileName, setProfileName] = useState(null);

  // animated emoji: scale, translateY and rotate for liveliness
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.18, duration: 450, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: -6, duration: 450, useNativeDriver: true }),
          Animated.timing(rotateAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.0, duration: 450, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 0, duration: 450, useNativeDriver: true }),
          Animated.timing(rotateAnim, { toValue: 0, duration: 450, useNativeDriver: true }),
        ]),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [scale, translateY, rotateAnim]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "8deg"],
  });

  // prefer profile name from server if available
  const displayName = profileName || params?.username || params?.name || "Landlord";

  useEffect(() => {
    (async () => {
      // If username/password were provided by registration, attempt auto-login
      const username = params?.username;
      const password = params?.password;

      if (username && password) {
        setAutoLoggingIn(true);
        setStatusMessage("Signing you in...");
        try {
          await loginRequest(username, password);
          // hydrate profile and capture username
          try {
            const profile = await refreshProfile();
            if (profile?.username || profile?.name) setProfileName(profile.username || profile.name);
          } catch (_) {
            // ignore profile fetch failure
          }
          router.replace("/(super_admin)/Home");
          return;
        } catch (err) {
          setStatusMessage("Auto sign-in failed. Please log in manually.");
          setAutoLoggingIn(false);
          return;
        }
      }

      // If no credentials passed, but backend may have issued tokens already,
      // try to refresh/hydrate profile and take user to landlord home if successful.
      setStatusMessage("Finalizing setup...");
      try {
        const profile = await refreshProfile();
        if (profile?.username || profile?.name) setProfileName(profile.username || profile.name);
        // if refreshProfile succeeded, navigate to landlord home
        router.replace("/(super_admin)/Home");
      } catch (err) {
        // if we can't fetch profile, stay on congrats screen and show CTA to login
        setStatusMessage("");
      }
    })();
  }, [params, refreshProfile, router]);

  return (
    <View style={styles.page}>
      <HeaderBack onPress={() => router.replace("/(super_admin)/Home")} />
      <View style={styles.centeredContent}>
        <Animated.Text
          accessibilityRole="image"
          style={[
            styles.emoji,
            {
              color: colors.primary,
              transform: [{ scale }, { translateY }, { rotate: rotation }],
            },
          ]}
        >
          🎉
        </Animated.Text>

        <Text style={[styles.title, { color: colors.textDark }]}>Welcome, {displayName}!</Text>

        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Your account has been successfully created.
        </Text>

        {statusMessage ? (
          <Text style={[styles.status, { color: colors.textMuted }]}>{statusMessage}</Text>
        ) : (
          <Text style={[styles.subtitle, { color: colors.textMuted, marginTop: 8 }]}>
            You can now manage your hostels, view applications and track payments from your dashboard.
          </Text>
        )}

        {!autoLoggingIn && !profileName && (
          <TouchableOpacity
            style={[styles.cta, { backgroundColor: colors.primary }]}
            onPress={() => router.replace("/Login")}
          >
            <Text style={styles.ctaText}>Go to Login</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: colors.background,
    },
    centeredContent: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    emoji: {
      fontSize: 72,
      marginBottom: 12,
    },
    title: {
      fontSize: 22,
      fontWeight: "700",
      marginTop: 6,
    },
    subtitle: {
      fontSize: 14,
      textAlign: "center",
      marginTop: 6,
    },
    status: {
      marginTop: 10,
      fontSize: 13,
      textAlign: "center",
    },
    cta: {
      marginTop: 18,
      paddingVertical: 12,
      paddingHorizontal: 50,
      borderRadius: 8,
    },
    ctaText: {
      color: "#fff",
      fontWeight: "700",
    },
  });
}

