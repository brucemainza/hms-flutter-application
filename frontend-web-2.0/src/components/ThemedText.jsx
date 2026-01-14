import React from "react";
import { useTheme } from "../contexts/ThemeContext";

export default function ThemedText({
  children,
  type = "default", // default, title, subtitle, link
  className = "",
  style = {},
  ...props
}) {
  const { colors } = useTheme();

  // Define base styles for web
  const baseStyles = {
    color: colors.textDark,
    transition: "color 0.2s ease",
    fontFamily: "system-ui, -apple-system, sans-serif",
    ...style,
  };

  // Add variants
  if (type === "title") {
    baseStyles.fontSize = "22px";
    baseStyles.fontWeight = "700";
  } else if (type === "subtitle") {
    baseStyles.fontSize = "18px";
    baseStyles.fontWeight = "600";
    baseStyles.color = colors.textMuted;
  } else if (type === "caption") {
    baseStyles.fontSize = "12px";
    baseStyles.color = colors.textMuted;
  } else if (type === "link") {
    baseStyles.color = colors.primary;
    baseStyles.cursor = "pointer";
    baseStyles.fontWeight = "500";
  }

  // Render as correct HTML tag based on type
  const Tag = type === "title" ? "h1" : type === "subtitle" ? "h2" : "p";

  return (
    <Tag style={baseStyles} className={className} {...props}>
      {children}
    </Tag>
  );
}
