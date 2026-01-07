// src/pages/TenantDashboard/TenantDashboard.jsx

import React from "react";
import TenantDashboardLayout from "./TenantDashboardLayout";
import SearchHostelsContent from "./SearchHostelsContent";

export default function TenantDashboard() {
  return (
    <TenantDashboardLayout>
      <SearchHostelsContent />
    </TenantDashboardLayout>
  );
}
