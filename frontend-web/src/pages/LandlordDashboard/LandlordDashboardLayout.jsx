// src/pages/LandlordDashboard/LandlordDashboardLayout.jsx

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
} from "lucide-react";
import { useNavigate } from "react-router-dom";

// --- Imports from @/components/ui/ (Adjust paths for this file's location) ---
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
import { Badge } from "../../components/ui/badge";
import { cn } from "../../lib/utils"; // cn utility

// --- NAV ITEMS DATA ---
const navItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    active: true,
    href: "/landlord/dashboard",
  },
  { name: "Tenants", icon: Users, href: "#" },
  { name: "Hostels", icon: Building, href: "/landlord/hostels" }, // The link to the new section
  { name: "Payments", icon: DollarSign, href: "#" },
  { name: "Damage Reports", icon: AlertTriangle, badge: 3, href: "#" },
  { name: "Notifications", icon: BellRing, href: "#" },
  { name: "Settings", icon: Settings, href: "#" },
];

// --- DASHBOARD LAYOUT COMPONENT ---
export default function LandlordDashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavigation = (href) => {
    if (href.startsWith("/")) {
      navigate(href);
      setSidebarOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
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
                    const isActive =
                      window.location.pathname.startsWith(item.href) &&
                      item.href !== "#";
                    return (
                      <li key={item.name}>
                        <a
                          onClick={() => handleNavigation(item.href)}
                          className={cn(
                            "group flex gap-x-3 rounded-md p-2 text-sm font-medium leading-6 transition-colors cursor-pointer",
                            isActive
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

      {/* Mobile sidebar (Ensure links use onClick={handleNavigation}) */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          sidebarOpen ? "block" : "hidden"
        )}
      >
        <div
          className="fixed inset-0 bg-background/80"
          onClick={() => setSidebarOpen(false)}
        />
        <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar">
          <div className="flex h-16 items-center justify-between px-6 border-b border-sidebar-border">
            <div className="flex items-center">
              <Building className="h-8 w-8 text-sidebar-foreground" />
              <span className="ml-2 text-xl font-semibold text-sidebar-foreground">
                PropertyHub
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <nav className="flex flex-1 flex-col px-6 py-4">
            <ul role="list" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name}>
                    <a
                      onClick={() => handleNavigation(item.href)}
                      className={cn(
                        "group flex gap-x-3 rounded-md p-2 text-sm font-medium leading-6 transition-colors cursor-pointer",
                        item.active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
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
          </nav>
        </aside>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar (Header) */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-border bg-card px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex flex-1 items-center">
              <h1 className="text-lg font-semibold text-foreground">
                Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-primary" />
              </Button>
              <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-border" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-8 w-8 rounded-full"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="/placeholder.svg" alt="User" />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        JD
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuItem>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Page content: This is where {children} (your dashboard content or form) renders */}
        <main className="py-8">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
