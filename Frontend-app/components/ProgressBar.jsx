// components/ProgressBar.jsx
import React from "react";
import { View, StyleSheet } from "react-native";
import Colors from "../constants/colors";

export default function ProgressBar({ step = 1, total = 4 }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {/* Line behind dots */}
        <View style={styles.line} />
        {Array.from({ length: total }).map((_, i) => {
          const idx = i + 1;
          const active = idx <= step;
          return (
            <View key={i} style={styles.item}>
              <View
                style={[
                  styles.dot,
                  active ? { backgroundColor: Colors.primary } : { backgroundColor: Colors.border }
                ]}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const DOT_SIZE = 16;
const LINE_HEIGHT = 4;

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    marginBottom: 16,
    marginTop: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: 220,
    height: DOT_SIZE + 16, // more vertical space for lowering
    position: "relative",
  },
  line: {
    position: "absolute",
    left: DOT_SIZE / 2,
    right: DOT_SIZE / 2,
    top: (DOT_SIZE + 16) / 2 - LINE_HEIGHT / 2 + 2, // lower the line a bit more
    height: LINE_HEIGHT,
    backgroundColor: "#E6EEF9",
    borderRadius: 2,
    zIndex: 1,
  },
  item: {
    alignItems: "center",
    zIndex: 2,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 0,
    backgroundColor: Colors.border,
  }
});
