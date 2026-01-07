// src/pages/TenantDashboard/SearchHostelsContent.jsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  GraduationCap,
  Bed,
  Filter,
  Heart,
  Building,
  X,
  DollarSign,
  Clock,
} from "lucide-react";

// --- Imports from @/components/ui/ ---
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../components/ui/dialog";
import { Label } from "../../components/ui/label";
import { Checkbox } from "../../components/ui/checkbox";
import { cn } from "../../lib/utils"; // cn utility

// --- MOCK DATA ---
const MOCK_HOSTELS = [
  {
    id: "1",
    name: "Chalala Heights",
    hostelAddress: "Chalala, Lusaka",
    targetUniversity: "University of Zambia",
    hostelGender: "Co-boarding",
    defaultMonthlyRent: 1500,
    availableBeds: 12,
    totalBedSpaces: 20,
    travelTime: "20 mins from campus",
    amenities: ["WiFi", "Security", "Cleaning"],
  },
  {
    id: "2",
    name: "Kabulonga Student Lodge",
    hostelAddress: "Kabulonga, Lusaka",
    targetUniversity: "ZCAS University",
    hostelGender: "Female",
    defaultMonthlyRent: 2200,
    availableBeds: 0, // Full
    totalBedSpaces: 15,
    travelTime: "15 mins from campus",
    amenities: ["Gym", "Pool", "Security"],
  },
  {
    id: "3",
    name: "Roma Park Residency",
    hostelAddress: "Roma, Lusaka",
    targetUniversity: "Mulungushi University",
    hostelGender: "Male",
    defaultMonthlyRent: 1800,
    availableBeds: 5,
    totalBedSpaces: 10,
    travelTime: "30 mins from campus",
    amenities: ["Solar", "Kitchen", "Laundry"],
  },
];

// 1. Hostel Card Component (content is the same)
const HostelCard = ({ hostel, onDetailsClick, onSaveClick }) => {
  // ... (HostelCard implementation)
  const isFull = hostel.availableBeds === 0;
  const bedsLeft = hostel.availableBeds;

  const getAvailabilityBadge = () => {
    if (isFull) {
      return (
        <Badge
          variant="destructive"
          className="bg-red-50 text-red-700 border-red-200"
        >
          Full
        </Badge>
      );
    }
    return (
      <Badge className="bg-green-50 text-green-700 border-green-200">
        Available
      </Badge>
    );
  };

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      <div className="h-40 bg-muted rounded-t-lg overflow-hidden flex items-center justify-center">
        <Building className="h-10 w-10 text-muted-foreground/50" />
      </div>
      <CardHeader className="p-4 pb-2 flex-row justify-between items-start space-y-0">
        <CardTitle className="text-lg font-semibold leading-tight flex-1 truncate">
          {hostel.name}
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-8 w-8 text-muted-foreground",
            isFull ? "hover:text-red-500" : "hover:text-primary"
          )}
          onClick={() => onSaveClick(hostel)}
        >
          <Heart className="h-5 w-5 fill-current" />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 p-4 pt-2 space-y-3">
        <div className="space-y-1 text-sm text-muted-foreground">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate">
                {hostel.hostelAddress.split(",")[0]}
              </span>
            </div>
            {getAvailabilityBadge()}
          </div>
          <div className="flex items-center">
            <GraduationCap className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{hostel.targetUniversity}</span>
          </div>
          <div className="flex items-center text-xs text-secondary-foreground pt-1">
            <Clock className="h-3 w-3 mr-1" />
            <span className="font-medium text-primary/80">
              {hostel.travelTime}
            </span>
          </div>
        </div>
        <div className="pt-2 border-t">
          <p className="text-xl font-bold text-card-foreground">
            K{hostel.defaultMonthlyRent.toLocaleString()}
            <span className="text-sm font-normal text-muted-foreground">
              /month
            </span>
          </p>
          <div className="flex items-center text-sm text-muted-foreground mt-1">
            <Bed className="h-4 w-4 mr-2" />
            <span>{bedsLeft} bedspaces available</span>
          </div>
        </div>
      </CardContent>
      <div className="flex items-center justify-end border-t p-4 pt-3">
        <Button
          onClick={() => onDetailsClick(hostel)}
          size="sm"
          className="w-full text-sm font-semibold"
          disabled={isFull}
        >
          {isFull ? "Join Wishlist" : "View Details"}
        </Button>
      </div>
    </Card>
  );
};
// 2. Filter Sidebar/Modal Content (content is the same)
const FilterContent = ({ filters, setFilters, onApply, isMobile }) => {
  // ... (FilterContent implementation)
  const handlePriceChange = (type, value) => {
    setFilters((prev) => ({
      ...prev,
      price: { ...prev.price, [type]: Number(value) },
    }));
  };

  const handleAmenityToggle = (amenity) => {
    setFilters((prev) => {
      const newAmenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity];
      return { ...prev, amenities: newAmenities };
    });
  };

  const universities = [
    "University of Zambia",
    "ZCAS University",
    "Mulungushi University",
    "Copperbelt University",
  ];

  return (
    <div className={cn("space-y-6", isMobile && "p-6")}>
      <h3 className="text-lg font-semibold border-b pb-2">Filter Hostels</h3>

      {/* University Filter */}
      <div className="space-y-2">
        <Label>University Proximity</Label>
        <Select
          value={filters.university}
          onValueChange={(value) =>
            setFilters((prev) => ({ ...prev, university: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select University" />
          </SelectTrigger>
          <SelectContent>
            {universities.map((u) => (
              <SelectItem key={u} value={u}>
                {u}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Gender Filter */}
      <div className="space-y-2">
        <Label>Gender</Label>
        <Select
          value={filters.gender}
          onValueChange={(value) =>
            setFilters((prev) => ({ ...prev, gender: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All</SelectItem>
            <SelectItem value="Male">Male Only</SelectItem>
            <SelectItem value="Female">Female Only</SelectItem>
            <SelectItem value="Co-boarding">Co-boarding (Mixed)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-2">
        <Label>Price Range (ZMW/month)</Label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label
              htmlFor="min-price"
              className="text-xs text-muted-foreground"
            >
              Min Price
            </Label>
            <Input
              id="min-price"
              type="number"
              value={filters.price.min}
              onChange={(e) => handlePriceChange("min", e.target.value)}
              placeholder="Min"
            />
          </div>
          <div>
            <Label
              htmlFor="max-price"
              className="text-xs text-muted-foreground"
            >
              Max Price
            </Label>
            <Input
              id="max-price"
              type="number"
              value={filters.price.max}
              onChange={(e) => handlePriceChange("max", e.target.value)}
              placeholder="Max"
            />
          </div>
        </div>
      </div>

      {/* Amenities Filter (Suggested Extra) */}
      <div className="space-y-2">
        <Label>Amenities</Label>
        <div className="grid grid-cols-2 gap-3">
          {["WiFi", "Security", "Water Included", "Study Area"].map(
            (amenity) => (
              <div key={amenity} className="flex items-center space-x-2">
                <Checkbox
                  id={`amenity-${amenity}`}
                  checked={filters.amenities.includes(amenity)}
                  onCheckedChange={() => handleAmenityToggle(amenity)}
                />
                <Label
                  htmlFor={`amenity-${amenity}`}
                  className="text-sm font-normal"
                >
                  {amenity}
                </Label>
              </div>
            )
          )}
        </div>
      </div>

      {isMobile && (
        <DialogFooter className="mt-8">
          <Button onClick={onApply} className="w-full">
            Apply Filters
          </Button>
        </DialogFooter>
      )}
    </div>
  );
};

// 3. Main Content Component (RESTRUCTURED FOR STICKY)
export default function SearchHostelsContent() {
  const navigate = useNavigate();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    gender: "All",
    price: { min: 0, max: 5000 },
    university: "University of Zambia",
    amenities: [],
  });
  const [pendingFilters, setPendingFilters] = useState(activeFilters);

  const filteredHostels = MOCK_HOSTELS.filter((hostel) => {
    return (
      activeFilters.university === "All" ||
      hostel.targetUniversity === activeFilters.university
    );
  });

  const handleApplyMobileFilters = () => {
    setActiveFilters(pendingFilters);
    setIsMobileFilterOpen(false);
  };

  const handleHostelDetails = (hostel) => {
    navigate(`/tenant/hostels/${hostel.id}`);
  };

  const handleSaveHostel = (hostel) => {
    console.log(
      `${hostel.name} was ${
        hostel.availableBeds === 0 ? "Wishlisted" : "Saved"
      }`
    );
  };

  return (
    // Outer div: Apply vertical padding here instead of the Layout
    <div className="space-y-6 pt-0 pb-8">
      {/* 1. Mobile Header (Search/Filter Button/Proximity) - STICKY on Mobile */}
      {/* We apply the horizontal padding only to the content of this sticky header. */}
      <div className="lg:hidden flex flex-col gap-4 sticky top-20 z-10 bg-background pb-4 px-4 sm:px-6">
        {/* Search Bar + Mobile Filter Button */}
        <div className="flex w-full gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search hostels, areas, or landlord name"
              className="w-full pl-10 h-11"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Mobile Filter Button */}
          <Button
            variant="outline"
            size="icon"
            className="flex lg:hidden h-11 w-11 flex-shrink-0"
            onClick={() => setIsMobileFilterOpen(true)}
          >
            <Filter className="h-5 w-5" />
          </Button>
        </div>

        {/* Default Proximity Message */}
        <p className="text-sm text-muted-foreground -mt-2">
          Showing hostels near **{activeFilters.university}**
        </p>
      </div>

      {/* 2. Main Layout: Filter Sidebar + Content (The core layout for desktop) */}
      <div className="flex gap-6 px-4 sm:px-6 lg:px-8">
        {/* DESKTOP FILTER SIDEBAR (STAYS STICKY) */}
        {/* top-24 (20 units header + 4 units margin/padding) works well. */}
        <Card className="hidden lg:block w-64 flex-shrink-0 sticky top-24 self-start">
          <CardContent className="p-4">
            <FilterContent
              filters={activeFilters}
              setFilters={setActiveFilters}
              isMobile={false}
              onApply={() => {}}
            />
          </CardContent>
        </Card>

        {/* RIGHT CONTENT SECTION (Search Bar + Results Grid) */}
        <div className="flex-1 space-y-6">
          {/* A. DESKTOP SEARCH BAR & PROXIMITY MESSAGE (MADE STICKY) */}
          {/* top-20 is right below the fixed header (h-20). z-10 ensures it covers scrolling cards. */}
          <div className="hidden lg:flex flex-col gap-4 sticky top-20 z-10 bg-background pb-4 pt-4 -mt-4">
            <div className="flex w-full gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search hostels, areas, or landlord name"
                  className="w-full pl-10 h-11"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground -mt-2">
              Showing hostels near **{activeFilters.university}**
            </p>
          </div>

          {/* B. HOSTEL RESULTS GRID (Scrollable content) */}
          <div>
            {filteredHostels.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredHostels.map((hostel) => (
                  <HostelCard
                    key={hostel.id}
                    hostel={hostel}
                    onDetailsClick={handleHostelDetails}
                    onSaveClick={handleSaveHostel}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-muted-foreground border border-dashed rounded-lg">
                <p className="font-semibold">
                  No hostels found matching your criteria.
                </p>
                <p className="text-sm">
                  Try adjusting your filters or search query.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE FILTER DIALOG (Modal) */}
      <Dialog open={isMobileFilterOpen} onOpenChange={setIsMobileFilterOpen}>
        <DialogContent className="sm:max-w-[425px] h-full sm:h-auto overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle>Filter Hostels</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileFilterOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </DialogHeader>
          <FilterContent
            filters={pendingFilters}
            setFilters={setPendingFilters}
            onApply={handleApplyMobileFilters}
            isMobile={true}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
