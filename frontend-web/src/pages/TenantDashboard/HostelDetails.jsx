import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  MapPin,
  GraduationCap,
  Bed,
  Heart,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Clock,
  Wifi,
  Shield,
  Utensils,
  BookOpen,
} from "lucide-react";

// --- Imports from @/components/ui/ ---
import TenantDashboardLayout from "./TenantDashboardLayout";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea"; // Used for Rules/Terms display
import { cn } from "../../lib/utils"; // cn utility

// --- MOCK DATA (to simulate fetching details for a specific hostel) ---
const MOCK_HOSTEL_DETAILS = {
  id: "1",
  name: "Chalala Heights",
  hostelAddress: "Chalala, Lusaka",
  targetUniversity: "University of Zambia",
  hostelGender: "Co-boarding",
  defaultMonthlyRent: 1500,
  availableBeds: 6, // Scenario: Available
  totalBedSpaces: 20,
  travelTime: "20 mins (3.5 km)",
  hostelFeatures:
    "Secure wall fence, on-site caretaker, daily cleaning of common areas, dedicated study room.",
  hostelRules:
    "Quiet hours 10pm-6am.\nNo smoking on premises.\nVisitors must sign in and out by 9pm.",
  termsAndConditions:
    "One month's rent deposit required.\nRent due by the 5th of the month.\nContract term: 1 academic year.",
  hostelImages: [
    { url: "/placeholder-room1.jpg" },
    { url: "/placeholder-exterior.jpg" },
  ],
  amenitiesList: [
    { name: "High-speed WiFi", icon: Wifi },
    { name: "24/7 Security", icon: Shield },
    { name: "Self-catering Kitchen", icon: Utensils },
    { name: "Study Room", icon: BookOpen },
  ],
};

const MOCK_FULL_HOSTEL = {
  ...MOCK_HOSTEL_DETAILS,
  id: "2",
  name: "Kabulonga Student Lodge",
  availableBeds: 0, // Scenario: Full - triggers Wishlist
};

// --- COMPONENTS ---

// 1. Hostel Image Gallery (Simplified)
const ImageGallery = ({ images, hostelName }) => (
  <div className="grid gap-2 sm:grid-cols-2 aspect-video">
    <div className="rounded-lg overflow-hidden relative sm:col-span-2 md:col-span-1">
      {/* Main large image */}
      <img
        src={images[0]?.url || "/placeholder.svg"}
        alt={`${hostelName} main view`}
        className="h-full w-full object-cover bg-muted"
      />
    </div>
    <div className="hidden md:grid gap-2 grid-rows-2 md:col-span-1">
      {/* Secondary images */}
      <img
        src={images[1]?.url || "/placeholder-2.svg"}
        alt={`${hostelName} second view`}
        className="h-full w-full object-cover rounded-lg bg-muted"
      />
      <div className="relative rounded-lg overflow-hidden">
        {/* Show image count on the last small slot */}
        <img
          src={images[2]?.url || "/placeholder-3.svg"}
          alt={`${hostelName} third view`}
          className="h-full w-full object-cover opacity-60 bg-muted"
        />
        <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-card-foreground">
          + {images.length - 2} Photos
        </div>
      </div>
    </div>
  </div>
);

// 2. Map & Proximity Accordion
const ProximityAccordion = ({ travelTime, targetUniversity }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="shadow-none border-t-0 rounded-t-none">
      <CardHeader
        className="flex flex-row items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          View distance from {targetUniversity}
        </CardTitle>
        {isOpen ? (
          <ChevronUp className="h-5 w-5" />
        ) : (
          <ChevronDown className="h-5 w-5" />
        )}
      </CardHeader>

      {isOpen && (
        <CardContent className="p-4 pt-0 space-y-3">
          {/* Mock Google Map Embed */}
          <div className="h-64 w-full bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center text-sm text-muted-foreground">
            [Google Maps API Embed: Route from {targetUniversity} to Hostel]
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="font-semibold text-card-foreground flex items-center gap-1">
              <Clock className="h-4 w-4 text-primary/80" />
              Travel Time: {travelTime}
            </div>
            <p className="text-xs text-muted-foreground">
              *Distance calculated automatically to ensure accuracy.
            </p>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

// 3. Main Component
export default function HostelDetails() {
  const navigate = useNavigate();
  const { hostelId } = useParams(); // Get ID from URL

  // For demo, toggle between available and full mock data
  const isAvailable = hostelId === "1"; // Assuming ID '1' is available
  const hostel = isAvailable ? MOCK_HOSTEL_DETAILS : MOCK_FULL_HOSTEL;

  if (!hostel) {
    return <TenantDashboardLayout>Hostel not found.</TenantDashboardLayout>;
  }

  const {
    name,
    hostelAddress,
    targetUniversity,
    hostelGender,
    defaultMonthlyRent,
    availableBeds,
    totalBedSpaces,
    travelTime,
    hostelFeatures,
    hostelRules,
    termsAndConditions,
    hostelImages,
    amenitiesList,
  } = hostel;

  const isFull = availableBeds === 0;

  const handleApplyClick = () => {
    if (isFull) {
      // If full, treat Apply button as Wishlist, then redirect to confirmation/status
      alert(`Joined wishlist for ${name}!`);
      // navigate('/tenant/wishlist'); // Navigate to Wishlist page
    } else {
      // Navigate to Application Type Selection screen
      navigate(`/tenant/hostels/${hostelId}/apply`);
    }
  };

  const handleSaveWishlistClick = () => {
    if (isFull) {
      alert(
        `🔔 You have been added to the wishlist for ${name}. We will notify you when a spot opens.`
      );
    } else {
      alert(`❤️ ${name} saved to your list!`);
    }
    // TODO: Implement actual save/wishlist logic
  };

  const formattedRent = defaultMonthlyRent.toLocaleString();
  const occupancyPercentage =
    ((totalBedSpaces - availableBeds) / totalBedSpaces) * 100;

  return (
    <TenantDashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header & Back Button (Hidden on Layout, so we add a manual back) */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="flex-shrink-0"
          >
            <ExternalLink className="h-5 w-5 rotate-180" />
          </Button>
          <h1 className="text-3xl font-bold">{name}</h1>
        </div>

        {/* Image Gallery */}
        <ImageGallery images={hostelImages} hostelName={name} />

        <div className="grid lg:grid-cols-3 gap-8">
          {/* LEFT COLUMN: Details & Map (Wide on small screens) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview Card */}
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-2xl">Overview</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-4">
                <div className="grid grid-cols-2 gap-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>{hostelAddress}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    <span>{targetUniversity}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bed className="h-4 w-4 text-primary" />
                    <span>{hostelGender}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-primary" />
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                      {availableBeds} beds available
                    </Badge>
                  </div>
                </div>

                {/* Description */}
                <div className="pt-4 border-t space-y-2">
                  <h3 className="text-lg font-semibold">Features</h3>
                  <p className="text-muted-foreground text-sm">
                    {hostelFeatures}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {amenitiesList.map((item, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        <item.icon className="h-3 w-3" />
                        {item.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rules and Terms */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Rules & Contract</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-lg">Hostel Rules</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <Textarea
                      readOnly
                      value={hostelRules}
                      rows={6}
                      className="text-sm bg-muted/50 border-none resize-none"
                    />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-lg">
                      Terms & Conditions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <Textarea
                      readOnly
                      value={termsAndConditions}
                      rows={6}
                      className="text-sm bg-muted/50 border-none resize-none"
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Price & CTA (Sticky on large screens) */}
          <div className="lg:col-span-1 space-y-6">
            {/* Pricing & CTA Card */}
            <Card className="lg:sticky lg:top-24">
              <CardContent className="p-4 space-y-4">
                <p className="text-4xl font-bold text-card-foreground">
                  K{formattedRent}
                  <span className="text-base font-normal text-muted-foreground">
                    /month
                  </span>
                </p>

                {/* Occupancy Status */}
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Occupancy</Label>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${occupancyPercentage}%`,
                        backgroundColor: isFull
                          ? "hsl(0 84.2% 60.2%)"
                          : "hsl(142.1 76.2% 36.3%)", // Red or Green
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground pt-1">
                    {availableBeds} of {totalBedSpaces} bedspaces available.
                  </p>
                </div>

                {/* Primary CTA */}
                <Button
                  className="w-full h-11 text-lg font-semibold"
                  onClick={handleApplyClick}
                  disabled={isFull}
                >
                  {isFull ? "Join Wishlist" : "Apply for Bed Space"}
                </Button>

                {/* Secondary Save/Wishlist CTA */}
                <Button
                  variant="outline"
                  className={cn(
                    "w-full h-10",
                    isFull && "border-red-400 text-red-600 hover:bg-red-50/50"
                  )}
                  onClick={handleSaveWishlistClick}
                >
                  <Heart
                    className={cn(
                      "h-4 w-4 mr-2",
                      isFull ? "fill-red-600" : "fill-transparent"
                    )}
                  />
                  {isFull ? "Add to Wishlist & Get Notified" : "Save for Later"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Map Accordion (Full width below the main content) */}
        <ProximityAccordion
          travelTime={travelTime}
          targetUniversity={targetUniversity}
        />
      </div>
    </TenantDashboardLayout>
  );
}
