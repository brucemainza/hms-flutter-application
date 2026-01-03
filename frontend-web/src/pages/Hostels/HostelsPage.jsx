// src/pages/Hostels/HostelsPage.jsx

"use client";

import React, { useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom"; // Keep react-router imports

// Adjust paths for the existing structure
import LandlordDashboardLayout from "../LandlordDashboard/LandlordDashboardLayout";
import AddHostelForm from "../AddHostel/AddHostelForm";

// --- Imports from @/components/ui/ (paths adjusted to be relative) ---
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  MapPin,
  GraduationCap,
  Bed,
  AlertCircle,
  Building, // Needed for Empty state and HostelCard
  ExternalLink, // Added for View Details dropdown item
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Checkbox } from "../../components/ui/checkbox";
import { Textarea } from "../../components/ui/textarea";

// FIX: Local Empty component definition
const Empty = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center p-16 space-y-6 border border-dashed rounded-lg bg-card text-center">
    <div className="p-3 bg-muted rounded-full">
      <Building className="h-8 w-8 text-primary/70" />
    </div>
    <h3 className="text-xl font-semibold text-foreground">{title}</h3>
    <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
    {action}
  </div>
);

// --- MOCK DATA (from your boilerplate) ---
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
    allowCustomPaymentTerms: true,
    hostelFeatures:
      "24/7 Security, High-speed WiFi, Cleaning services, Study rooms",
    featureTags: ["WiFi", "Security", "Cleaning"],
    caretakerName: "John Mwale",
    caretakerPhoneNumber: "0977123456",
    hostelRules: "No smoking\nQuiet hours 10pm-6am\nNo visitors after 9pm",
    termsAndConditions:
      "Monthly rent due by 5th of each month\nDamage deposit: ZMW 1000",
    hostelImages: [],
  },
  {
    id: "2",
    name: "Kabulonga Student Lodge",
    hostelAddress: "Kabulonga, Lusaka",
    targetUniversity: "ZCAS University",
    hostelGender: "Female",
    defaultMonthlyRent: 2200,
    availableBeds: 0,
    totalBedSpaces: 15,
    allowCustomPaymentTerms: false,
    hostelFeatures: "Gym, Swimming pool, Study areas, 24/7 Security",
    featureTags: ["Gym", "Pool", "Security"],
    caretakerName: "Mary Banda",
    caretakerPhoneNumber: "0966234567",
    hostelRules: "Female only residence\nNo loud music\nVisitors must sign in",
    termsAndConditions: "Rent payable monthly\nNo refunds after 15th",
    hostelImages: [],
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
    allowCustomPaymentTerms: true,
    hostelFeatures: "Solar power backup, Modern kitchen, Laundry services",
    featureTags: ["Solar", "Kitchen", "Laundry"],
    caretakerName: "Peter Phiri",
    caretakerPhoneNumber: "0955345678",
    hostelRules:
      "Respect common areas\nNo pets allowed\nQuiet study environment",
    termsAndConditions:
      "Security deposit required\nMonthly or termly payment options",
    hostelImages: [],
  },
];

// RE-IMPLEMENTED COMPONENT: HostelCard with spacing and footer fixes.
const HostelCard = ({ hostel, handleAction }) => {
  const occupancyPercentage =
    ((hostel.totalBedSpaces - hostel.availableBeds) / hostel.totalBedSpaces) *
    100;
  const bedsLeft = hostel.availableBeds;
  const maxBeds = hostel.totalBedSpaces;

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-0">
        {" "}
        {/* Adjusted spacing */}
        <CardTitle className="text-lg font-semibold leading-tight">
          {hostel.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 p-4 pt-2 space-y-3">
        {/* Hostel Info Section */}
        <div className="space-y-1 text-sm text-muted-foreground">
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{hostel.hostelAddress}</span>
          </div>
          <div className="flex items-center">
            <GraduationCap className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{hostel.targetUniversity}</span>
          </div>
          <div className="flex items-center">
            <Building className="h-4 w-4 mr-2 flex-shrink-0" />
            <span>{hostel.hostelGender}</span>
          </div>
        </div>
        {/* Occupancy & Rent Section */}
        <div className="pt-2 ">
          <p className="text-xl font-bold text-card-foreground">
            K{hostel.defaultMonthlyRent.toLocaleString()}
            <span className="text-sm font-normal text-muted-foreground">
              /month
            </span>
          </p>
          <div className="flex items-center text-sm text-muted-foreground mt-1">
            <Bed className="h-4 w-4 mr-2" />
            <span>
              {bedsLeft} of {maxBeds} beds available (
              {occupancyPercentage.toFixed(0)}% full)
            </span>
          </div>
        </div>
      </CardContent>

      {/* FIX: Footer with uniform height and visible 'View' button */}
      <div className="flex items-center justify-between border-t pt-4 px-4">
        {" "}
        {/* Uniform, contained height with py-2 */}
        {/* The 'View' Button: Font size increased and made bold/uppercase for visibility */}
        <Button
          variant="link"
          size="sm"
          className=" text-md   tracking-wider " // <-- FIX
          onClick={() => handleAction("view", hostel)}
        >
          View
        </Button>
        {/* The 3-dot action button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              {" "}
              {/* Uniform small size */}
              <MoreVertical className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => handleAction("view", hostel)}
              className="flex items-center gap-2"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              <span>View Details</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleAction("edit", hostel)}
              className="flex items-center gap-2"
            >
              <Edit className="mr-2 h-4 w-4" />
              <span>Edit Hostel</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleAction("delete", hostel)}
              className="text-destructive focus:text-destructive flex items-center gap-2"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete Hostel</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
};

// --- CONSOLIDATED HOSTEL MANAGEMENT CONTENT ---
function HostelManagementContent() {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine initial tab based on URL, matching previous logic
  const initialTab = location.pathname.endsWith("/hostels/manage")
    ? "manage"
    : "add";

  const [activeSubTab, setActiveSubTab] = useState(initialTab);
  const [hostels, setHostels] = useState(MOCK_HOSTELS);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  const handleAction = (action, hostel) => {
    setSelectedHostel(hostel);
    if (action === "view") setViewModalOpen(true);
    if (action === "edit") {
      // Deep copy to ensure changes in modal don't affect card until save
      setEditFormData({ ...hostel });
      setEditModalOpen(true);
    }
    if (action === "delete") setDeleteModalOpen(true);
  };

  const handleEditChange = useCallback((name, value) => {
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleDelete = () => {
    // TODO: Call DELETE API endpoint
    setHostels(hostels.filter((h) => h.id !== selectedHostel.id));
    setDeleteModalOpen(false);
    setSelectedHostel(null);
  };

  const handleEditSave = () => {
    // TODO: Call PUT/PATCH API endpoint
    setHostels(
      hostels.map((h) => (h.id === selectedHostel.id ? { ...editFormData } : h))
    );
    setEditModalOpen(false);
    setSelectedHostel(null);
  };

  const handleAddHostelComplete = (newHostelData) => {
    // TODO: Call POST API endpoint to create hostel
    const newHostel = {
      id: String(hostels.length + 1),
      availableBeds: newHostelData.totalBedSpaces, // Initially all beds are available
      hostelImages: newHostelData.hostelImages || [],
      ...newHostelData,
    };
    setHostels([...hostels, newHostel]);
    setActiveSubTab("manage");
    navigate("/landlord/hostels/manage"); // Update URL to match new tab
  };

  // Handler to change both the state and the URL when a tab is clicked
  const handleTabChange = (value) => {
    setActiveSubTab(value);
    if (value === "manage") {
      navigate("/landlord/hostels/manage");
    } else if (value === "add") {
      navigate("/landlord/hostels/add");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Hostel Management
          </h2>
          <p className="text-muted-foreground">
            Manage your properties and track availability across locations.
          </p>
        </div>
      </div>

      <Tabs
        value={activeSubTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="add">Add Hostel</TabsTrigger>
          <TabsTrigger value="manage">Manage Hostels</TabsTrigger>
        </TabsList>

        <TabsContent value="add" className="mt-6">
          {/* This is the initial state with a prompt if no hostels exist */}
          {hostels.length === 0 ? (
            <Card className="border-dashed">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Plus className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Add a New Hostel</CardTitle>
                <CardDescription>
                  Register a new property to start onboarding students and
                  collecting rent.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center pb-8">
                <Button
                  size="lg"
                  className="px-8"
                  onClick={() => handleTabChange("add")}
                >
                  Start Hostel Registration
                </Button>
              </CardContent>
            </Card>
          ) : (
            <AddHostelForm
              onComplete={handleAddHostelComplete}
              onBack={() => handleTabChange("manage")}
            />
          )}
        </TabsContent>

        <TabsContent value="manage" className="mt-6 space-y-4">
          {/* EMPTY STATE - REFINED COPY */}
          {hostels.length === 0 ? (
            <Empty
              title="No hostels added yet"
              description="Start by adding your first property to manage your student accommodations."
              action={
                <Button onClick={() => handleTabChange("add")}>
                  Add your first hostel
                </Button>
              }
            />
          ) : (
            <>
              {/* HOSTEL CARDS - USING THE NEW FIXED HostelCard COMPONENT */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {hostels.map((hostel) => (
                  <HostelCard
                    key={hostel.id}
                    hostel={hostel}
                    handleAction={handleAction}
                  />
                ))}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* --- View Dialog/Modal (RETAINING RICH STRUCTURE) --- */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedHostel?.name}</DialogTitle>
            <DialogDescription>View complete hostel details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            {/* Basic Information */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Basic Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Hostel Name
                  </p>
                  <p className="text-sm">{selectedHostel?.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Address
                  </p>
                  <p className="text-sm">{selectedHostel?.hostelAddress}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Target University
                  </p>
                  <p className="text-sm">{selectedHostel?.targetUniversity}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Gender Policy
                  </p>
                  <p className="text-sm">{selectedHostel?.hostelGender}</p>
                </div>
              </div>
            </div>

            {/* Capacity & Pricing */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Capacity & Pricing</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Total Beds
                  </p>
                  <p className="text-sm font-medium">
                    {selectedHostel?.totalBedSpaces}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Available
                  </p>
                  <p className="text-sm font-medium">
                    {selectedHostel?.availableBeds}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Monthly Rent
                  </p>
                  <p className="text-sm font-medium">
                    ZMW {selectedHostel?.defaultMonthlyRent.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase font-semibold">
                  Custom Payment Terms
                </p>
                <p className="text-sm">
                  {selectedHostel?.allowCustomPaymentTerms
                    ? "Allowed"
                    : "Not Allowed"}
                </p>
              </div>
            </div>

            {/* Features & Amenities */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Features & Amenities</h4>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase font-semibold">
                  Description
                </p>
                <p className="text-sm">
                  {selectedHostel?.hostelFeatures || "No features listed"}
                </p>
              </div>
              {selectedHostel?.featureTags &&
                selectedHostel.featureTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedHostel.featureTags.map((tag, idx) => (
                      <Badge key={idx} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
            </div>

            {/* Caretaker Details */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Caretaker Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Name
                  </p>
                  <p className="text-sm">
                    {selectedHostel?.caretakerName || "Not provided"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Phone
                  </p>
                  <p className="text-sm">
                    {selectedHostel?.caretakerPhoneNumber || "Not provided"}
                  </p>
                </div>
              </div>
            </div>

            {/* Rules & Terms */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Rules & Terms</h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Hostel Rules
                  </p>
                  <div className="rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap">
                    {selectedHostel?.hostelRules || "No rules specified"}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">
                    Terms & Conditions
                  </p>
                  <div className="rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap">
                    {selectedHostel?.termsAndConditions || "No terms specified"}
                  </div>
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Hostel Images</h4>
              {selectedHostel?.hostelImages &&
              selectedHostel.hostelImages.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {selectedHostel.hostelImages.map((img, i) => (
                    <div
                      key={i}
                      className="aspect-video rounded bg-muted border overflow-hidden"
                    >
                      <img
                        src={img.dataUrl || "/placeholder.svg"}
                        alt={`Hostel ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No images uploaded
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setViewModalOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setViewModalOpen(false);
                setEditFormData({ ...selectedHostel });
                setEditModalOpen(true);
              }}
            >
              Edit Hostel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- Edit Dialog/Modal (RETAINING RICH STRUCTURE) --- */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Hostel</DialogTitle>
            <DialogDescription>
              Update the details for this hostel
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            {/* Basic Information */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold">Basic Information</h4>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-name">Hostel Name</Label>
                  <Input
                    id="edit-name"
                    value={editFormData.name || ""}
                    onChange={(e) => handleEditChange("name", e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-address">Address</Label>
                  <Input
                    id="edit-address"
                    value={editFormData.hostelAddress || ""}
                    onChange={(e) =>
                      handleEditChange("hostelAddress", e.target.value)
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-university">Target University</Label>
                    <Select
                      value={editFormData.targetUniversity || ""}
                      onValueChange={(value) =>
                        handleEditChange("targetUniversity", value)
                      }
                    >
                      <SelectTrigger id="edit-university">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="University of Zambia">
                          University of Zambia (UNZA)
                        </SelectItem>
                        <SelectItem value="ZCAS University">
                          ZCAS University
                        </SelectItem>
                        <SelectItem value="Mulungushi University">
                          Mulungushi University
                        </SelectItem>
                        <SelectItem value="Copperbelt University">
                          Copperbelt University (CBU)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-gender">Gender Policy</Label>
                    <Select
                      value={editFormData.hostelGender || ""}
                      onValueChange={(value) =>
                        handleEditChange("hostelGender", value)
                      }
                    >
                      <SelectTrigger id="edit-gender">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male Only</SelectItem>
                        <SelectItem value="Female">Female Only</SelectItem>
                        <SelectItem value="Co-boarding">
                          Co-boarding (Mixed)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Capacity & Pricing */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Capacity & Pricing</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-beds">Total Bed Spaces</Label>
                  <Input
                    id="edit-beds"
                    type="number"
                    value={editFormData.totalBedSpaces || 0}
                    onChange={(e) =>
                      handleEditChange(
                        "totalBedSpaces",
                        Number.parseInt(e.target.value) || 0
                      )
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-rent">Monthly Rent (ZMW)</Label>
                  <Input
                    id="edit-rent"
                    type="number"
                    value={editFormData.defaultMonthlyRent || 0}
                    onChange={(e) =>
                      handleEditChange(
                        "defaultMonthlyRent",
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-custom-terms"
                  checked={editFormData.allowCustomPaymentTerms || false}
                  onCheckedChange={(checked) =>
                    handleEditChange("allowCustomPaymentTerms", checked)
                  }
                />
                <Label
                  htmlFor="edit-custom-terms"
                  className="text-sm font-normal"
                >
                  Allow custom payment terms
                </Label>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Features & Amenities</h4>
              <div className="grid gap-2">
                <Label htmlFor="edit-features">Features Description</Label>
                <Textarea
                  id="edit-features"
                  value={editFormData.hostelFeatures || ""}
                  onChange={(e) =>
                    handleEditChange("hostelFeatures", e.target.value)
                  }
                  rows={3}
                />
              </div>
            </div>

            {/* Caretaker */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Caretaker Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-caretaker-name">Caretaker Name</Label>
                  <Input
                    id="edit-caretaker-name"
                    value={editFormData.caretakerName || ""}
                    onChange={(e) =>
                      handleEditChange("caretakerName", e.target.value)
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-caretaker-phone">Caretaker Phone</Label>
                  <Input
                    id="edit-caretaker-phone"
                    value={editFormData.caretakerPhoneNumber || ""}
                    onChange={(e) =>
                      handleEditChange("caretakerPhoneNumber", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            {/* Rules & Terms */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-semibold">Rules & Terms</h4>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-rules">Hostel Rules</Label>
                  <Textarea
                    id="edit-rules"
                    value={editFormData.hostelRules || ""}
                    onChange={(e) =>
                      handleEditChange("hostelRules", e.target.value)
                    }
                    rows={4}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-terms">Terms & Conditions</Label>
                  <Textarea
                    id="edit-terms"
                    value={editFormData.termsAndConditions || ""}
                    onChange={(e) =>
                      handleEditChange("termsAndConditions", e.target.value)
                    }
                    rows={4}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog - No changes needed */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-center">Delete Hostel</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {selectedHostel?.name}
              </span>
              ? This action cannot be undone and will remove all associated
              data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="flex-1 sm:flex-none"
            >
              Delete Hostel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// --- FINAL EXPORTED PAGE COMPONENT ---
export default function HostelsPage() {
  return (
    <LandlordDashboardLayout>
      <HostelManagementContent />
    </LandlordDashboardLayout>
  );
}
