// src/pages/TenantDashboard/TenantDashboardLayout.jsx (UPDATED)

import React, { useState } from "react";
import {
  Menu,
  X,
  Bell,
  Search,
  Heart,
  User,
  LogOut,
  ListOrdered,
} from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";

// --- Imports from @/components/ui/ ---
import { Button } from "../../components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { cn } from "../../lib/utils";

// --- NAV ITEMS DATA ---
const navItems = [
  { name: "Search Hostels", icon: Search, href: "/tenant/dashboard" },
  { name: "My Applications", icon: ListOrdered, href: "/tenant/applications" },
  { name: "Wishlist", icon: Heart, href: "/tenant/wishlist" },
  // Profile remains in the user dropdown
];

const getTitle = (pathname) => {
  const activeItem = navItems.find((item) => item.href === pathname);
  return activeItem ? activeItem.name : "Dashboard"; // Fallback
};

// --- TenantSidebar (KEPT FOR MOBILE ONLY) ---
const TenantSidebar = ({ isMobileOpen, setIsMobileOpen, pathname }) => (
  <>
    {/* Overlay for mobile */}
    <div
      className={cn(
        "fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden",
        isMobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
      onClick={() => setIsMobileOpen(false)}
    />

    {/* Sidebar (Mobile Only) */}
    <div
      className={cn(
        "fixed left-0 top-0 z-50 flex h-full w-64 flex-col border-r bg-card transition-transform lg:hidden",
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex h-20 items-center justify-between border-b px-6">
        <Link to="/tenant/dashboard" className="text-xl font-bold text-primary">
          HMS
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground",
              pathname === item.href &&
                "bg-primary/10 text-primary font-medium hover:text-primary"
            )}
            onClick={() => setIsMobileOpen(false)}
          >
            <item.icon className="h-5 w-5" />
            {item.name}
          </Link>
        ))}
      </nav>
    </div>
  </>
);

export default function TenantDashboardLayout({ children }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const pageTitle = getTitle(location.pathname); // Get page title

  const handleLogout = () => {
    // Perform logout logic (clear token, etc.)
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* 1. Mobile-Only Sidebar */}
      <TenantSidebar
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        pathname={location.pathname}
      />

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header (Sticky Top Navigation) */}
        <div className="sticky top-0 z-30 flex h-20 items-center border-b bg-card px-4 sm:px-6 lg:px-8">
          <div className="flex w-full items-center justify-between">
            {/* Logo/Mobile Menu Toggle / Page Title (REPLACED) */}
            <div className="flex items-center gap-6">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setIsMobileOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </Button>
              {/* --- PAGE TITLE (NEW REPLACEMENT) --- */}
              <h1 className="text-xl font-bold text-card-foreground">
                {pageTitle}
              </h1>
              {/* ------------------------------------ */}

              {/* --- DESKTOP NAVIGATION LINKS --- */}
              <nav className="hidden lg:flex items-center space-x-4">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "text-sm font-medium transition-colors hover:text-primary",
                      location.pathname === item.href
                        ? "text-primary border-b-2 border-primary pb-1"
                        : "text-muted-foreground"
                    )}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Right Side: Notifications & User */}
            <div className="flex items-center gap-3">
              {/* Notification Button */}
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-primary" />
              </Button>
              <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-border" />
              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-9 w-9 rounded-full"
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src="/placeholder.svg" alt="Tenant User" />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        TS
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/tenant/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-500"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Page content: NO PADDING HERE */}
        <main className="flex-1 py-8">{children}</main>
      </div>
    </div>
  );
}
