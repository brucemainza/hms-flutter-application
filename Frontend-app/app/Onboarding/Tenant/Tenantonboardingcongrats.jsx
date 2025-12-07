// app/Congratulations.jsx
import React, { useMemo, useEffect, useState, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import HeaderBack from "../../../components/HeaderBack";
import { useTheme } from "../../../contexts/ThemeContext";
import { loginRequest } from "../../../app/lib/api";
import { useAuth } from "../../../contexts/AuthContext";

export default function Congratulations() {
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

  const displayName = profileName || params?.username || params?.name || "Tenant";

  useEffect(() => {
    (async () => {
      const username = params?.username;
      const password = params?.password;

      if (username && password) {
        setAutoLoggingIn(true);
        setStatusMessage("Signing you in...");
        try {
          await loginRequest(username, password);
          try {
            const profile = await refreshProfile();
            if (profile?.username || profile?.name) setProfileName(profile.username || profile.name);
          } catch (_) {
            // ignore profile fetch failure
          }
          router.replace("/(tenant)/Home");
          return;
        } catch (err) {
          setStatusMessage("Auto sign-in failed. You can continue to explore as a guest or log in.");
          setAutoLoggingIn(false);
          return;
        }
      }

      // If no credentials passed, attempt to hydrate profile (maybe tokens already set)
      setStatusMessage("Finalizing setup...");
      try {
        const profile = await refreshProfile();
        if (profile?.username || profile?.name) setProfileName(profile.username || profile.name);
        router.replace("/(tenant)/Home");
      } catch (err) {
        // stay on congrats screen and show CTA
        setStatusMessage("");
      }
    })();
  }, [params, refreshProfile, router]);

  return (
    <View style={styles.page}>
      <HeaderBack onPress={() => router.replace("/(tenant)/Home")} />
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
          Your profile is ready.
        </Text>

        {statusMessage ? (
          <Text style={[styles.status, { color: colors.textMuted }]}>{statusMessage}</Text>
        ) : (
          <Text style={[styles.subtitle, { color: colors.textMuted, marginTop: 8 }]}>
            Start exploring hostels that match your preferences.
          </Text>
        )}

        {!autoLoggingIn && !profileName && (
          <>
            <TouchableOpacity
              style={[styles.cta, { backgroundColor: colors.primary }]}
              onPress={() => router.replace("/Search")}
            >
              <Text style={styles.ctaText}>Explore Hostels</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.ctaSecondary, { borderColor: colors.border }]}
              onPress={() => router.replace("/Login")}
            >
              <Text style={[styles.ctaTextSecondary, { color: colors.textDark }]}>Go to Login</Text>
            </TouchableOpacity>
          </>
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
      paddingHorizontal: 48,
      borderRadius: 8,
      width: "100%",
      alignItems: "center",
    },
    ctaText: {
      color: "#fff",
      fontWeight: "700",
    },
    ctaSecondary: {
      marginTop: 12,
      paddingVertical: 12,
      paddingHorizontal: 48,
      borderRadius: 8,
      width: "100%",
      alignItems: "center",
      borderWidth: 1,
    },
    ctaTextSecondary: {
      fontWeight: "700",
    },
  });
}
