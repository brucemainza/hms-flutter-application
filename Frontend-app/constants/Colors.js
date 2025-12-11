// constants/colors.js
export const lightColors = {
  primary: "#1E88FF",    // bright blue
  primaryDark: "#0F6BE6",
  background: "#FFFFFF",
  navigationBarBackground: "#FFFFFF", // navigation bar background for light mode
  textDark: "#111827",
  textMuted: "#6B7280",
  muted: "#6B7280",      // alias for textMuted for backward compatibility
  border: "#E5E7EB",
  card: "#F8FAFC",
  inputBackground: "#F3F4F6",
  placeholder: "#9CA3AF",
  viewText: "#111827", // added: text color for small view/action buttons in light mode
};

export const darkColors = {
  primary: "#66B2FF",    // light blue from the image
  primaryDark: "#4A9EFF",
  background: "#292f3aff", // very dark gray/black from the image
  navigationBarBackground: "#1a1e26ff", // darker shade for navigation bar in dark mode
  textDark: "#FFFFFF",   // white text
  textMuted: "#D1D5DB",  // light gray text
  muted: "#D1D5DB",      // alias for textMuted
  border: "#374151",     // dark gray border
  card: "#2D2D2D",       // dark gray card background
  inputBackground: "#333333", // dark gray input background
  placeholder: "#9CA3AF",
  viewText: "#ffffffff", // black text for view button in dark mode
};

// Default export for backward compatibility (light theme)
export default lightColors;
