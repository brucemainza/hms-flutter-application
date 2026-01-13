import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom"; // Replaces <Stack />
import Sidebar from "../components/Layout/Sidebar";
import MobileNav from "../components/Layout/MobileNav"; // This is your converted BottomNav
import { useTheme } from "../contexts/ThemeContext";

export default function DashboardLayout({ role = "admin" }) {
  const { colors } = useTheme();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Choose the correct nav based on role
  let navItems = [];
  if (role === "admin") navItems = require("../constants/navConfig").ADMIN_NAV;
  else if (role === "landlord")
    navItems = require("../constants/navConfig").LANDLORD_NAV;
  else navItems = require("../constants/navConfig").TENANT_NAV;

  // Responsive Listener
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
      {/* 1. Desktop Sidebar (Hidden on Mobile) */}
      {!isMobile && <Sidebar navItems={navItems} />}

      {/* 2. Main Content Area */}
      <main
        style={{
          flex: 1,
          marginLeft: isMobile ? 0 : "250px", // Push content when sidebar is visible
          padding: "20px",
          marginBottom: isMobile ? "80px" : 0, // Make space for bottom nav on mobile
        }}
      >
        {/* <Outlet> renders the current page, just like <Slot> or <Stack> */}
        <Outlet />
      </main>

      {/* 3. Mobile Bottom Nav (Hidden on Desktop) */}
      {isMobile && <MobileNav navItems={navItems} />}
    </div>
  );
}
