import React, { useEffect } from "react";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import OnboardingUserType from "./pages/OnboardingUserType";
import OnboardingForTenantsForm from "./pages/OnboardingForTenants/OnboardingForTenantsForm";
import OnboardingForLandlordsForm from "./pages/OnboardingForLandlords/OnboardingForLandlordsForm";
import LandlordDashboard from "./pages/LandlordDashboard/LandlordDashboard";
import HostelsPage from "./pages/Hostels/HostelsPage";
// --- NEW TENANT IMPORTS ---
import TenantDashboard from "./pages/TenantDashboard/TenantDashboard";
import HostelDetails from "./pages/TenantDashboard/HostelDetails"; // NEW IMPORT

// This function manages the theme logic
const useDynamicTheme = () => {
  useEffect(() => {
    const root = document.documentElement;

    // 1. Define the media query for the system's dark theme
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    // 2. Function to apply the correct theme based on logic
    const applyTheme = (e) => {
      const savedTheme = localStorage.getItem("theme"); // 'light', 'dark', or null

      // A. If the user has saved a preference, use it and exit.
      if (savedTheme === "dark") {
        root.classList.add("dark");
        return;
      }
      if (savedTheme === "light") {
        root.classList.remove("dark");
        return;
      }

      // B. If no user preference is saved, follow the system setting (e.g. from the media query 'e')
      if (e.matches) {
        // System is Dark
        root.classList.add("dark");
      } else {
        // System is Light
        root.classList.remove("dark");
      }
    };

    // Initial check and setup of the listener
    // The mediaQuery object itself has an `matches` property for the initial state.
    applyTheme(mediaQuery);

    // 3. Add the listener to the media query for dynamic changes
    mediaQuery.addEventListener("change", applyTheme);

    // 4. Cleanup function to remove the listener when the component unmounts
    return () => {
      mediaQuery.removeEventListener("change", applyTheme);
    };
  }, []); // Empty dependency array ensures it runs only once on mount
};

export default function App() {
  useDynamicTheme(); // <--- Call the hook here

  return (
    <>
      <BrowserRouter>
        <Routes>
          {/*
            1. Initial Path: Redirects the base URL to the starting Onboarding page.
              You can change the default page as needed.
          */}
          <Route path="/" element={<Navigate to="/onboarding" replace />} />
          {/* 2. Onboarding Flow Routes */}
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/user-type" element={<OnboardingUserType />} />
          {/* Tenant Path: onboarding.jsx -> onboardingusertype.jsx -> onboarding/tenant */}
          <Route
            path="/onboarding/tenant"
            element={<OnboardingForTenantsForm />}
          />
          {/* Landlord Path: onboarding.jsx -> onboardingusertype.jsx -> onboarding/landlord */}
          <Route
            path="/onboarding/landlord"
            element={<OnboardingForLandlordsForm />}
          />
          {/* 3. Login Route: onboarding.jsx -> login */}
          <Route path="/login" element={<Login />} />
          {/* 🔑 NEW ROUTE: Landlord Dashboard */}
          <Route path="/landlord/dashboard" element={<LandlordDashboard />} />
          {/* Use HostelsPage to wrap both the list and the Add Hostel Form */}
          {/* Hostels Routes: Use Redirect to default the base URL to the 'Add Hostel' tab */}
          <Route
            path="/landlord/hostels"
            element={<Navigate to="/landlord/hostels/add" replace />}
          />
          <Route path="/landlord/hostels/add" element={<HostelsPage />} />
          <Route path="/landlord/hostels/manage" element={<HostelsPage />} />
          {/* 🔑 NEW TENANT ROUTES */}
          <Route path="/tenant/dashboard" element={<TenantDashboard />} />
          {/* Dynamic route for Hostel Details */}
          <Route path="/tenant/hostels/:hostelId" element={<HostelDetails />} />
          {/* Placeholder for the Application Type screen */}
          <Route
            path="/tenant/hostels/:hostelId/apply"
            element={<HostelDetails />}
          />{" "}
          {/* Temporarily redirecting to details */}
          {/* Placeholder for other tenant pages */}
          <Route path="/tenant/applications" element={<TenantDashboard />} />
          <Route path="/tenant/wishlist" element={<TenantDashboard />} />
          <Route path="/tenant/profile" element={<TenantDashboard />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}
