import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./layouts/DashboardLayout";

// Placeholder components (we will build these next!)
const AdminHome = () => <h1>Admin Home</h1>;
const Tenants = () => <h1>Tenants Page</h1>;

function App() {
  return (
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

          {/* Fallback */}
          <Route path="*" element={<div>Page Not Found</div>} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
