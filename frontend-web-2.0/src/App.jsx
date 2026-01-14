import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext"; // Vite will find the .jsx automatically now
import { AuthProvider } from "./contexts/AuthContext";
import DashboardLayout from "./layouts/DashboardLayout";
import AdminHome from "./pages/admin/AdminHome";

// Placeholder components
const Tenants = () => <h1 style={{ padding: "20px" }}>Tenants Page</h1>;

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            {/* Admin Routes */}
            <Route path="/admin" element={<DashboardLayout role="admin" />}>
              <Route path="home" element={<AdminHome />} />
              <Route path="tenants" element={<Tenants />} />
              {/* Redirect /admin to /admin/home */}
              <Route index element={<Navigate to="/admin/home" replace />} />
            </Route>

            {/* Default Redirect: Send users to admin home for now */}
            <Route path="/" element={<Navigate to="/admin/home" replace />} />

            {/* Fallback */}
            <Route
              path="*"
              element={<div style={{ padding: "20px" }}>Page Not Found</div>}
            />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
