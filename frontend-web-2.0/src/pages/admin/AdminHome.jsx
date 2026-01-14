import React, { useEffect, useState } from "react";
import {
  Bell,
  Building,
  Users,
  Home,
  FileText,
  Wrench,
  UserPlus,
  Megaphone,
  MapPin,
} from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import { getAssignedHostels, getAdminStats } from "../../lib/api";

export default function AdminHome() {
  const { colors } = useTheme();
  const [hostels, setHostels] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [hostelsRes, statsRes] = await Promise.all([
        getAssignedHostels(),
        getAdminStats(),
      ]);
      setHostels(hostelsRes.data);
      setStats(statsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="p-8 text-textMuted animate-pulse">
        Loading Dashboard...
      </div>
    );

  return (
    <div className="flex-1 bg-background min-h-screen pb-20">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 mb-2">
        <div>
          <p className="text-xs font-medium text-textMuted uppercase tracking-wider">
            Overview
          </p>
          <h1 className="text-2xl font-bold text-textDark">Hostel Manager</h1>
        </div>
        <button className="relative p-2 bg-card rounded-full border border-border hover:bg-muted transition-colors">
          <Bell size={22} className="text-textDark" />
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-primary rounded-full border-2 border-card"></span>
        </button>
      </div>

      {/* Hostels Horizontal Section */}
      <div className="px-6 mb-8">
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-lg font-bold text-textDark">Your Hostels</h2>
          <span className="text-sm text-primary font-semibold cursor-pointer">
            View All
          </span>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {hostels.map((hostel) => (
            <div
              key={hostel.id}
              className="min-w-[260px] bg-card p-5 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Building size={20} className="text-primary" />
                </div>
                <span className="bg-success/10 text-success text-[10px] font-bold px-2 py-1 rounded-md uppercase">
                  Active
                </span>
              </div>
              <h3 className="font-bold text-textDark mb-1">{hostel.name}</h3>
              <div className="flex items-center gap-1 text-textMuted text-xs">
                <MapPin size={12} /> {hostel.address}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-6 grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Tenants"
          value={stats?.totalTenants || 0}
          Icon={Users}
          theme="primary"
        />
        <StatCard
          label="Total Rooms"
          value={stats?.totalRooms || 0}
          Icon={Home}
          theme="success"
        />
        <StatCard
          label="Pending"
          value={stats?.pendingRequests || 0}
          Icon={FileText}
          theme="warning"
        />
        <StatCard
          label="Maintenance"
          value={stats?.activeMaintenance || 0}
          Icon={Wrench}
          theme="danger"
        />
      </div>

      {/* Quick Actions */}
      <div className="px-6">
        <h2 className="text-lg font-bold text-textDark mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4">
          <button className="flex flex-col items-center justify-center p-6 bg-card border border-border rounded-2xl hover:border-primary transition-all group">
            <UserPlus className="text-textMuted group-hover:text-primary mb-2" />
            <span className="text-sm font-semibold text-textDark">
              Add Tenant
            </span>
          </button>
          <button className="flex flex-col items-center justify-center p-6 bg-card border border-border rounded-2xl hover:border-primary transition-all group">
            <Megaphone className="text-textMuted group-hover:text-primary mb-2" />
            <span className="text-sm font-semibold text-textDark">
              Broadcast
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, Icon, theme }) {
  const themes = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-danger/10 text-danger",
  };
  return (
    <div className="bg-card p-4 rounded-2xl border border-border shadow-sm">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${themes[theme]}`}
      >
        <Icon size={20} />
      </div>
      <div className="text-2xl font-bold text-textDark leading-none mb-1">
        {value}
      </div>
      <div className="text-xs font-medium text-textMuted tracking-wide">
        {label}
      </div>
    </div>
  );
}
