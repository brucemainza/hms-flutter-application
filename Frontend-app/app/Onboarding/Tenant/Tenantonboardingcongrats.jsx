// app/Congratulations.jsx
import React, { useMemo, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
// HeaderBack component removed
import { useTheme } from "../../../contexts/ThemeContext";

// Define the properties for the three confetti pieces
const confettiPieces = [
    { x: -20, y: -40, delay: 0, rotation: '20deg', color: 'red' },
    { x: 0, y: -55, delay: 100, rotation: '0deg', color: 'yellow' },
    { x: 25, y: -45, delay: 200, rotation: '-15deg', color: 'blue' },
];

export default function Congratulations() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Animated values for the continuous popper bounce/shake (loop)
  const popperScale = useRef(new Animated.Value(1)).current;
  const popperRotateAnim = useRef(new Animated.Value(0)).current;

  // Animated values for the one-time confetti burst (run once)
  const confettiAnims = useRef(confettiPieces.map(() => ({
    translateY: new Animated.Value(0),
    translateX: new Animated.Value(0),
    opacity: new Animated.Value(1),
    scale: new Animated.Value(0.5),
  }))).current;

  // --- 1. Popper Continuous Loop Animation ---
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(popperScale, { toValue: 1.15, duration: 400, useNativeDriver: true }),
          Animated.timing(popperRotateAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(popperScale, { toValue: 1.0, duration: 400, useNativeDriver: true }),
          Animated.timing(popperRotateAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [popperScale, popperRotateAnim]);

  const popperRotation = popperRotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "12deg"],
  });

  // --- 2. Confetti Burst Animation (Runs Once) ---
  useEffect(() => {
    const burstDuration = 800;
    const burstAnimations = confettiPieces.map((piece, index) => {
      const anims = confettiAnims[index];
      
      return Animated.parallel([
        // Fly outward (Translate)
        Animated.timing(anims.translateX, { 
            toValue: piece.x, 
            duration: burstDuration, 
            delay: piece.delay, 
            useNativeDriver: true 
        }),
        Animated.timing(anims.translateY, { 
            toValue: piece.y, 
            duration: burstDuration, 
            delay: piece.delay, 
            useNativeDriver: true 
        }),
        // Grow and Fade (Scale and Opacity)
        Animated.timing(anims.scale, { 
            toValue: 1.5, 
            duration: burstDuration, 
            delay: piece.delay, 
            useNativeDriver: true 
        }),
        Animated.timing(anims.opacity, { 
            toValue: 0, 
            duration: burstDuration + 200, // Fade slightly slower
            delay: piece.delay, 
            useNativeDriver: true 
        }),
      ]);
    });

    Animated.parallel(burstAnimations).start();
  }, [confettiAnims]);

  const displayName = params?.username || params?.name || "Tenant";

  return (
    <View style={styles.page}>
      {/* HeaderBack component removed */}
      <View style={styles.centeredContent}>
        
        {/* Confetti Pieces (Simulated 3D Burst) */}
        {confettiPieces.map((piece, index) => {
          const anims = confettiAnims[index];
          
          const rotation = piece.rotation; // Static rotation for the particle shape
          
          return (
            <Animated.Text
              key={index}
              style={[
                styles.confetti,
                { 
                    color: piece.color,
                    // Initial position is centered, then transforms apply
                    transform: [
                        { translateX: anims.translateX },
                        { translateY: anims.translateY },
                        { scale: anims.scale },
                        { rotate: rotation },
                    ],
                    opacity: anims.opacity,
                },
              ]}
            >
              * {/* Using a star/dot character as a confetti shape */}
            </Animated.Text>
          );
        })}

        {/* The Main Party Popper Emoji (Continuous Loop) - REPLACED 🎉 with ✅ */}
        <Animated.Text
          accessibilityRole="image"
          style={[
            styles.emoji,
            {
              color: colors.primary,
              // Apply the continuous popper animation transforms
              transform: [{ scale: popperScale }, { rotate: popperRotation }],
            },
          ]}
        >
          ✅
        </Animated.Text>

        <Text style={[styles.title, { color: colors.textDark }]}>Welcome, {displayName}!</Text>

        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Your profile is ready.
        </Text>

        <Text style={[styles.subtitle, { color: colors.textMuted, marginTop: 8 }]}>
          Start exploring hostels that match your preferences.
        </Text>

        <TouchableOpacity
          style={[styles.cta, { backgroundColor: colors.primary }]}
          onPress={() => router.replace("/(tenant)/Search")}
        >
          <Text style={styles.ctaText}>Explore Hostels</Text>
        </TouchableOpacity>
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
    // Main emoji style
    emoji: {
      fontSize: 72,
      marginBottom: 12,
      zIndex: 1, // Ensure it sits above the background
    },
    // Confetti piece style
    confetti: {
        fontSize: 30, // Larger size for better visibility
        position: 'absolute', // Absolute positioning relative to centeredContent
        top: '45%', // Position near the emoji center
        zIndex: 0, // Sit behind the main emoji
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