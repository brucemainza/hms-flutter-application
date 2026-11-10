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
  primary: "#387ec5ff",    // light blue from the image
  primaryDark: "#4A9EFF",
  background: "#313233", // updated: from oklch(0.1983 0.0076 248.21) in index.css
  navigationBarBackground: "#313233", // updated: match background color
  textDark: "#FFFFFF",   // white text
  textMuted: "#D1D5DB",  // light gray text
  muted: "#D1D5DB",      // alias for textMuted
  border: "#4A4A4A",     // updated: from oklch(0.3495 0.011 248.14) in index.css
  card: "#3A3A3C",       // updated: from oklch(0.2458 0.0112 254.05) in index.css
  inputBackground: "#3A3A3C", // updated: from oklch(0.2505 0.0088 255.59) in index.css
  placeholder: "#9CA3AF",
  viewText: "#ffffffff", // black text for view button in dark mode
};

// Default export for backward compatibility (light theme)
export default lightColors;