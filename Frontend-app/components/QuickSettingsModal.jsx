// components/QuickSettingsModal.jsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Switch,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";

export default function QuickSettingsModal({ visible, onClose, settings, onSettingChange }) {
  const { colors, isDarkMode } = useTheme();

  const quickSettingsItems = [
    {
      id: "notifications",
      title: "Notifications",
      icon: "notifications-outline",
      type: "toggle",
      value: settings?.notificationsEnabled ?? true,
      disabled: true,
    },
    {
      id: "emailUpdates",
      title: "Email Updates",
      icon: "mail-outline",
      type: "toggle",
      value: settings?.emailUpdates ?? true,
      disabled: true,
    },
    {
      id: "isDarkMode",
      title: "Dark Mode",
      icon: isDarkMode ? "moon-outline" : "sunny-outline",
      type: "toggle",
      value: settings?.isDarkMode ?? false,
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <TouchableOpacity activeOpacity={1}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textDark }]}>
                Quick Settings
              </Text>
              <TouchableOpacity
                style={[styles.closeButton, { backgroundColor: colors.inputBackground }]}
                onPress={onClose}
              >
                <Ionicons name="close" size={20} color={colors.textDark} />
              </TouchableOpacity>
            </View>

            {/* Settings List */}
            <View style={styles.settingsList}>
              {quickSettingsItems.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.settingItem,
                    { backgroundColor: colors.card, borderColor: colors.border }
                  ]}
                >
                  <View style={styles.settingLeft}>
                    <View
                      style={[
                        styles.settingIconContainer,
                        { backgroundColor: colors.primary + "15" }
                      ]}
                    >
                      <Ionicons name={item.icon} size={20} color={colors.primary} />
                    </View>
                    <Text
                      style={[
                        styles.settingTitle,
                        { color: item.disabled ? colors.textMuted : colors.textDark },
                      ]}
                    >
                      {item.title}
                    </Text>
                  </View>
                  <Switch
                    value={item.value}
                    onValueChange={(value) => onSettingChange(item.id, value)}
                    trackColor={{
                      false: colors.border,
                      true: item.disabled ? colors.border : colors.primary,
                    }}
                    thumbColor={
                      item.disabled
                        ? colors.textMuted
                        : isDarkMode
                        ? colors.inputBackground
                        : "#fff"
                    }
                    disabled={item.disabled}
                  />
                </View>
              ))}
            </View>

            {/* Info Text */}
            <Text style={[styles.infoText, { color: colors.textMuted }]}>
              Toggle settings to customize your experience. Changes are saved automatically.
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  settingsList: {
    gap: 12,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
  infoText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },
});
