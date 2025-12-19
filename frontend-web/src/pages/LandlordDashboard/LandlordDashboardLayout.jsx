// LandlordDashboardLayout.jsx

import React, { useState } from "react";
import {
  Menu,
  X,
  Bell,
  LayoutDashboard,
  Users,
  Building,
  DollarSign,
  AlertTriangle,
  BellRing,
  Settings,
  Plus,
  ExternalLink,
  Copy,
  Check,
  TrendingDown,
  ChevronDown,
} from "lucide-react"; // Import all icons needed
import { useNavigate } from "react-router-dom"; // Import useNavigate
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Button,
  Badge,
  cn,
} from "YOUR_COMPONENTS_PATH"; // **IMPORTANT: Adjust this import path**

// --- DATA DEFINITIONS (Move this from LandlordDashboard.jsx) ---
const navItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    active: true,
    href: "/landlord/dashboard",
  }, // Added href
  { name: "Tenants", icon: Users, href: "#" },
  { name: "Hostels", icon: Building, href: "/landlord/hostels" }, // Added href for the new Hostels tab
  { name: "Payments", icon: DollarSign, href: "#" },
  { name: "Damage Reports", icon: AlertTriangle, badge: 3, href: "#" },
  { name: "Notifications", icon: BellRing, href: "#" },
  { name: "Settings", icon: Settings, href: "#" },
];

// --- DASHBOARD LAYOUT COMPONENT (Moved from LandlordDashboard.jsx) ---
export default function LandlordDashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate(); // Initialize navigate here

  // Helper function to handle navigation
  const handleNavigation = (href) => {
    if (href.startsWith("/")) {
      navigate(href);
      setSidebarOpen(false); // Close sidebar on mobile
    } else {
      // Handle external links or placeholders if needed
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        {/* ... (Content exactly as you had it in LandlordDashboard.jsx) ... */}
        {/* IMPORTANT: Update the <a> tag to use onClick and the new handleNavigation */}
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-sidebar-border bg-sidebar px-6">
          <div className="flex h-16 shrink-0 items-center">
            <Building className="h-8 w-8 text-sidebar-foreground" />
            <span className="ml-2 text-xl font-semibold text-sidebar-foreground">
              PropertyHub
            </span>
          </div>
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    // Determine if the current item is active based on the current path
                    const isActive =
                      window.location.pathname.startsWith(item.href) &&
                      item.href !== "#";
                    return (
                      <li key={item.name}>
                        <a
                          onClick={() => handleNavigation(item.href)} // Use onClick
                          className={cn(
                            "group flex gap-x-3 rounded-md p-2 text-sm font-medium leading-6 transition-colors cursor-pointer", // Added cursor-pointer
                            isActive // Use isActive state
                              ? "bg-sidebar-accent text-sidebar-accent-foreground"
                              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          )}
                        >
                          <Icon
                            className="h-5 w-5 shrink-0"
                            aria-hidden="true"
                          />
                          {item.name}
                          {item.badge && (
                            <Badge
                              variant="secondary"
                              className="ml-auto bg-primary text-primary-foreground"
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </aside>

      {/* Mobile sidebar (same changes to navigation) */}
      {/* ... (Ensure mobile links also use onClick={handleNavigation}) ... */}

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar (Header remains the same) */}
        {/* ... */}

        {/* Page content */}
        <main className="py-8">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
