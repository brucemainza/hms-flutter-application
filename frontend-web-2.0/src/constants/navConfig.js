import { 
  Home, Users, Bed, Wrench, User, 
  Search, Bookmark, FileText, Briefcase, CreditCard 
} from 'lucide-react'; // We'll use lucide-react or react-icons for web

export const ADMIN_NAV = [
  { name: "Home", path: "/admin/home", icon: Home },
  { name: "Tenants", path: "/admin/tenants", icon: Users },
  { name: "Rooms", path: "/admin/rooms", icon: Bed },
  { name: "Maintenance", path: "/admin/maintenance", icon: Wrench },
  { name: "Profile", path: "/admin/profile", icon: User },
];

export const TENANT_NAV = [
  { name: "Search", path: "/search", icon: Search },
  { name: "Saved", path: "/saved", icon: Bookmark },
  { name: "Home", path: "/home", icon: Home },
  { name: "Applications", path: "/applications", icon: FileText },
  { name: "Profile", path: "/profile", icon: User },
];

export const LANDLORD_NAV = [
  { name: "Home", path: "/landlord/home", icon: Home },
  { name: "Hostels", path: "/landlord/hostels", icon: Briefcase },
  { name: "Applications", path: "/landlord/applications", icon: FileText },
  { name: "Payments", path: "/landlord/payments", icon: CreditCard },
  { name: "Profile", path: "/landlord/profile", icon: User },
];