import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";

export default function MobileNav({ navItems }) {
  const { colors } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: "65px",
        backgroundColor: colors.card,
        borderTop: `1px solid ${colors.border}`,
        display: "flex",
        justifyContent: "space-around",
        alignItems: "center",
        paddingBottom: "env(safe-area-inset-bottom)", // Handles iPhone notches
        zIndex: 1000,
      }}
    >
      {navItems.map((item) => {
        const active = isActive(item.path);
        const Icon = item.icon;
        return (
          <button
            key={item.name}
            onClick={() => navigate(item.path)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              background: "none",
              border: "none",
              cursor: "pointer",
              flex: 1,
              gap: "4px",
            }}
          >
            <Icon
              size={22}
              color={active ? colors.primary : colors.textMuted}
            />
            <span
              style={{
                fontSize: "11px",
                color: active ? colors.primary : colors.textMuted,
                fontWeight: active ? "600" : "400",
              }}
            >
              {item.name}
            </span>
            {active && (
              <div
                style={{
                  width: "4px",
                  height: "4px",
                  borderRadius: "50%",
                  backgroundColor: colors.primary,
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
