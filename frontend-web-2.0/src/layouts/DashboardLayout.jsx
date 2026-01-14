import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Layout/Sidebar";
import MobileNav from "../components/Layout/MobileNav";
import { useTheme } from "../contexts/ThemeContext";
// Import the navigation configurations directly
import { ADMIN_NAV, LANDLORD_NAV, TENANT_NAV } from "../constants/navConfig";

export default function DashboardLayout({ role = "admin" }) {
  const { colors } = useTheme();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Determine which navigation items to show based on the role prop
  const navItems =
    role === "admin"
      ? ADMIN_NAV
      : role === "landlord"
      ? LANDLORD_NAV
      : TENANT_NAV;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: colors.background,
        color: colors.textDark,
      }}
    >
      {/* Sidebar for Desktop */}
      {!isMobile && <Sidebar navItems={navItems} />}

      <main
        style={{
          flex: 1,
          marginLeft: isMobile ? 0 : "250px",
          padding: "20px",
          marginBottom: isMobile ? "80px" : 0,
          minHeight: "100vh",
          transition: "margin 0.3s ease",
        }}
      >
        <Outlet />
      </main>

      {/* Bottom Nav for Mobile */}
      {isMobile && <MobileNav navItems={navItems} />}
    </div>
  );
}
