import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";

export default function Sidebar({ navItems }) {
  const { colors } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <aside
      style={{
        width: "250px",
        height: "100vh",
        backgroundColor: colors.card,
        borderRight: `1px solid ${colors.border}`,
        display: "flex",
        flexDirection: "column",
        padding: "20px",
        position: "fixed", // Keep it fixed on the left
        left: 0,
        top: 0,
      }}
    >
      {/* Logo Area */}
      <div style={{ marginBottom: "40px", paddingLeft: "10px" }}>
        <h1
          style={{
            color: colors.primary,
            fontSize: "24px",
            fontWeight: "bold",
          }}
        >
          HMS Web
        </h1>
      </div>

      {/* Navigation Links */}
      <nav style={{ flex: 1 }}>
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                padding: "12px 16px",
                marginBottom: "8px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: active ? colors.primary + "15" : "transparent", // 15 is opacity
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <Icon
                size={20}
                color={active ? colors.primary : colors.textMuted}
                style={{ marginRight: "12px" }}
              />
              <span
                style={{
                  color: active ? colors.primary : colors.textMuted,
                  fontWeight: active ? "600" : "400",
                  fontSize: "15px",
                }}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
