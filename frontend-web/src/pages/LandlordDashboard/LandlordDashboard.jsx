// src/pages/LandlordDashboard/LandlordDashboard.jsx

import React, { useState, useCallback } from "react";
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
  TrendingUp,
  ExternalLink,
  Copy,
  Check,
  TrendingDown,
  ChevronDown,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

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
import { Badge } from "../../components/ui/badge";
import { cn } from "../../lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "../../components/ui/dialog";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { ChartContainer } from "../../components/ui/chart";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../components/ui/collapsible";

// --- DATA DEFINITIONS (from dashboard-content.jsx) ---
const chartData = [
  { month: "Jul", amount: 45000 },
  { month: "Aug", amount: 52000 },
  { month: "Sep", amount: 48000 },
  { month: "Oct", amount: 61000 },
  { month: "Nov", amount: 55000 },
  { month: "Dec", amount: 67000 },
];

const tenants = [
  {
    name: "Chanda Mwila",
    hostel: "Chalala Heights",
    status: "Paid for December",
    dueDate: "Dec 15, 2024",
  },
  {
    name: "Thandiwe Phiri",
    hostel: "Kabulonga Student Lodge",
    status: "Pending December rent",
    dueDate: "Dec 1, 2024",
  },
  {
    name: "Kelvin Banda",
    hostel: "Chalala Heights",
    status: "Paid for December",
    dueDate: "Dec 15, 2024",
  },
  {
    name: "Ruth Zulu",
    hostel: "Roma Park Boarding House",
    status: "Late payment – reminder sent",
    dueDate: "Dec 5, 2024",
  },
  {
    name: "Brian Tembo",
    hostel: "Kabulonga Student Lodge",
    status: "Cleared outstanding balance",
    dueDate: "Dec 15, 2024",
  },
  {
    name: "Grace Lungu",
    hostel: "Libala Greenview Lodge",
    status: "Paid for December",
    dueDate: "Dec 15, 2024",
  },
];

const damageReports = [
  {
    hostel: "Chalala Heights",
    issue: "Broken window in Room 204",
    status: "Pending Review",
  },
  {
    hostel: "Kabulonga Student Lodge",
    issue: "Leaking faucet in bathroom",
    status: "In Progress",
  },
  {
    hostel: "Roma Park Boarding House",
    issue: "Damaged door lock - Unit 3B",
    status: "Resolved",
  },
  {
    hostel: "Libala Greenview Lodge",
    issue: "Cracked ceiling in common area",
    status: "Pending Review",
  },
];

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, active: true },
  { name: "Tenants", icon: Users },
  { name: "Hostels", icon: Building },
  { name: "Payments", icon: DollarSign },
  { name: "Damage Reports", icon: AlertTriangle, badge: 3 },
  { name: "Notifications", icon: BellRing },
  { name: "Settings", icon: Settings },
];

// --- DASHBOARD LAYOUT COMPONENT (from dashboard-layout.jsx) ---
const LandlordDashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
                    return (
                      <li key={item.name}>
                        <a
                          href="#"
                          className={cn(
                            "group flex gap-x-3 rounded-md p-2 text-sm font-medium leading-6 transition-colors",
                            item.active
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

      {/* Mobile sidebar */}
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
                      href="#"
                      className={cn(
                        "group flex gap-x-3 rounded-md p-2 text-sm font-medium leading-6 transition-colors",
                        item.active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                      onClick={() => setSidebarOpen(false)}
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
        {/* Top bar */}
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

        {/* Page content */}
        <main className="py-8">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
};

// --- DASHBOARD CONTENT COMPONENT (from dashboard-content.jsx) ---
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const currentAmount = payload[0].value;
    const currentIndex = chartData.findIndex((d) => d.amount === currentAmount);
    const previousAmount =
      currentIndex > 0 ? chartData[currentIndex - 1].amount : null;
    const percentChange = previousAmount
      ? ((currentAmount - previousAmount) / previousAmount) * 100
      : null;

    return (
      <div className="rounded-lg border border-border bg-background p-3 shadow-lg">
        <p className="text-sm font-semibold text-foreground">
          {payload[0].payload.month}
        </p>
        <p className="text-lg font-bold text-foreground">
          K{currentAmount.toLocaleString()}
        </p>
        {percentChange !== null && (
          <div className="mt-1 flex items-center gap-1 text-xs">
            {percentChange > 0 ? (
              <TrendingUp className="h-3 w-3 text-green-600" />
            ) : (
              <TrendingDown className="h-3 w-3 text-red-600" />
            )}
            <span
              className={percentChange > 0 ? "text-green-600" : "text-red-600"}
            >
              {percentChange > 0 ? "+" : ""}
              {percentChange.toFixed(1)}% from previous month
            </span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

const LandlordDashboardContent = () => {
  const navigate = useNavigate(); // <--- ADD THIS LINE
  const [selectedHostel, setSelectedHostel] = useState("all");
  const [dateRange, setDateRange] = useState("this-month");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedHostelForLink, setSelectedHostelForLink] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [damageReportsOpen, setDamageReportsOpen] = useState(true);

  const handleAddHostelClick = () => {
    // <--- ADD THIS FUNCTION
    // This is the route we agreed on for the multi-step form
    navigate("/landlord/hostels/add");
  };

  const generateLink = useCallback(() => {
    const link = `https://propertyhub.app/register?hostel=${selectedHostelForLink}`;
    setGeneratedLink(link);
  }, [selectedHostelForLink]);

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [generatedLink]);

  const averageAmount =
    chartData.reduce((sum, item) => sum + item.amount, 0) / chartData.length;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back, John Doe
          </h2>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening across your hostels
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Select value={selectedHostel} onValueChange={setSelectedHostel}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="All Hostels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Hostels</SelectItem>
              <SelectItem value="chalala">Chalala Heights</SelectItem>
              <SelectItem value="kabulonga">Kabulonga Student Lodge</SelectItem>
              <SelectItem value="roma">Roma Park Boarding House</SelectItem>
              <SelectItem value="libala">Libala Greenview Lodge</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-full sm:w-[150px]">
              <SelectValue placeholder="This Month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add Hostel</CardTitle>
            <CardDescription>
              Register a new property to your portfolio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              onClick={handleAddHostelClick} // ✅ Wired the navigation handler
            >
              <Plus className="mr-2 h-4 w-4" />
              Add New Hostel
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Onboard Existing Tenants</CardTitle>
            <CardDescription>
              Generate registration links for your tenants to create accounts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
              <DialogTrigger asChild>
                <Button className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Generate Tenant Link
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Generate Tenant Registration Link</DialogTitle>
                  <DialogDescription>
                    Select a hostel to generate a unique registration link for
                    your tenants.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="hostel">Select Hostel</Label>
                    <Select
                      value={selectedHostelForLink}
                      onValueChange={setSelectedHostelForLink}
                    >
                      <SelectTrigger id="hostel">
                        <SelectValue placeholder="Choose a hostel" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="chalala">
                          Chalala Heights Boarding House
                        </SelectItem>
                        <SelectItem value="kabulonga">
                          Kabulonga Student Lodge
                        </SelectItem>
                        <SelectItem value="roma">
                          Roma Park Boarding House
                        </SelectItem>
                        <SelectItem value="kamwala">
                          Kamwala Annex Hostels
                        </SelectItem>
                        <SelectItem value="libala">
                          Libala Greenview Lodge
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {generatedLink && (
                    <div className="space-y-2">
                      <Label htmlFor="link">Generated Link</Label>
                      <div className="flex gap-2">
                        <Input
                          id="link"
                          value={generatedLink}
                          readOnly
                          className="font-mono text-xs"
                        />
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={copyLink}
                        >
                          {copied ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  {!generatedLink ? (
                    <Button
                      onClick={generateLink}
                      disabled={!selectedHostelForLink}
                      className="bg-primary text-primary-foreground"
                    >
                      Generate Link
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        setGeneratedLink("");
                        setSelectedHostelForLink("");
                        setModalOpen(false);
                      }}
                    >
                      Done
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">
              Total Rent Collected
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">
              K67,400
            </div>
            <p className="text-xs text-muted-foreground">This Month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">
              Outstanding Rent
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">
              K8,200
            </div>
            <p className="text-xs text-muted-foreground">2 tenants overdue</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">
              Total Tenants
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">124</div>
            <p className="text-xs text-muted-foreground">Across all hostels</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">
              Hostels Managed
            </CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">4</div>
          </CardContent>
        </Card>
      </div>

      {/* Rent Overview and Summary */}
      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4 overflow-hidden">
          <CardHeader>
            <CardTitle>Rent Overview</CardTitle>
            <CardDescription>
              Monthly rent collection over the past 6 months
            </CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6 overflow-hidden">
            <div className="overflow-x-auto">
              <ChartContainer
                config={{
                  amount: {
                    label: "Amount",
                    // ✅ FIX 1: Point to your primary color using oklch()
                    color: "var(--primary)",
                  },
                }}
                className="h-[250px] sm:h-[300px] min-w-[400px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ left: 0, right: 10 }}
                    barGap={4}
                    barCategoryGap="20%"
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                      tickFormatter={(value) => `K${value / 1000}k`}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ReferenceLine
                      y={averageAmount}
                      stroke="hsl(var(--muted-foreground))"
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                      label={{
                        value: "Avg",
                        position: "right",
                        fill: "var(--muted-foreground)",
                        fontSize: 11,
                        offset: 10,
                      }}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{
                        fill: "var(--popover)", // 1. Use theme-aware color variable
                        fillOpacity: 0.8, // 2. Use dedicated SVG opacity prop
                      }}
                    />
                    <Bar
                      dataKey="amount"
                      radius={[4, 4, 0, 0]} // ✅ FIX 2: Use the dynamic variable generated by ChartContainer
                      fill="var(--color-amount)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 overflow-hidden">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription>Current month statistics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 max-w-full">
            <div className="space-y-2">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-sm">
                <span className="text-muted-foreground">Expected Rent</span>
                <span className="font-semibold text-card-foreground text-base sm:text-sm">
                  K75,600
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-full bg-muted" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-sm">
                <span className="text-muted-foreground">Collected Rent</span>
                <span className="font-semibold text-card-foreground text-base sm:text-sm">
                  K67,400
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-[89%] bg-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-sm">
                <span className="text-muted-foreground">Outstanding Rent</span>
                <span className="font-semibold text-card-foreground text-base sm:text-sm">
                  K8,200
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-[11%] bg-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tenant Status Preview */}
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Tenant Status</CardTitle>
            <CardDescription>Recent rent payment status</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-auto bg-transparent"
          >
            View All Tenants
            <ExternalLink className="ml-2 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-6 sm:px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">
                      Tenant Name
                    </TableHead>
                    <TableHead className="whitespace-nowrap">Hostel</TableHead>
                    <TableHead className="whitespace-nowrap">
                      Rent Status
                    </TableHead>
                    <TableHead className="whitespace-nowrap">
                      Due Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tenants.map((tenant, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium whitespace-nowrap">
                        {tenant.name}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {tenant.hostel}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {tenant.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {tenant.dueDate}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      <Collapsible open={damageReportsOpen} onOpenChange={setDamageReportsOpen}>
        <Card>
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Recent Damage Reports</CardTitle>
              <CardDescription>Issues reported by tenants</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none bg-transparent"
              >
                View All Reports
                <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm">
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      damageReportsOpen ? "rotate-180" : ""
                    }`}
                  />
                </Button>
              </CollapsibleTrigger>
            </div>
          </CardHeader>
          <CollapsibleContent>
            <CardContent>
              <div className="space-y-4">
                {damageReports.map((report, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-3 border-b border-border pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="space-y-1 flex-1">
                      <p className="text-sm font-medium text-card-foreground">
                        {report.hostel}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {report.issue}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`w-fit ${
                        report.status === "Resolved"
                          ? "border-green-200 bg-green-50 text-green-700"
                          : report.status === "In Progress"
                          ? "border-primary-200 bg-primary-50 text-primary-700"
                          : "border-yellow-200 bg-yellow-50 text-yellow-700"
                      }`}
                    >
                      {report.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};

// --- FINAL EXPORTED PAGE COMPONENT ---
export default function LandlordDashboard() {
  return (
    <LandlordDashboardLayout>
      <LandlordDashboardContent />
    </LandlordDashboardLayout>
  );
}
