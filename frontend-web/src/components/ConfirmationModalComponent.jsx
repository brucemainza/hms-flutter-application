// ConfirmationModalComponent.jsx - REUSABLE IMPLEMENTATION

"use client";

import { CheckIcon } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

// Import all necessary field components
import InputComponent from "./InputComponent";
import DatePickerComponent from "./DatePickerComponent";
import NrcNumberComponent from "./NrcNumberComponent";
import ContactComponent from "./ContactComponent";
import PasswordComponent from "./PasswordComponent";
import ConfirmPasswordComponent from "./ConfirmPasswordComponent";
import AddressComponent from "./AddressComponent";
import FileUploadComponent from "./FileUploadComponent";
import SignaturePreviewComponent from "./SignaturePreviewComponent"; // 🔑 IMPORTED PREVIEW COMPONENT

// 🔑 MODAL CONFIGURATION based on role
const MODAL_CONFIG = {
  tenant: {
    title: "Review Your Details",
    bodyText:
      "Please confirm that your information is correct. These details will be used in your hostel application.",
  },
  landlord: {
    title: "Finalize Your Hostel Setup",
    bodyText:
      "Review your details before proceeding. Once confirmed, your hostel will be ready to receive tenants and manage rent through the system.",
  },
};

// 🔑 SUB-COMPONENT: Renders fields specific to the TENANT form
const TenantFields = ({ data, handleChange }) => (
  <form className="space-y-6">
        {/* PERSONAL DETAILS (Step 1) */}   {" "}
    <h3 className="font-semibold border-b pb-2 text-lg">Personal Details</h3>   {" "}
    <FileUploadComponent
      label="Profile Picture"
      name="profilePic"
      value={data.profilePic}
      onChange={handleChange}
    />
       {" "}
    <InputComponent
      label="Full Name"
      name="fullName"
      value={data.fullName}
      onChange={handleChange}
    />{" "}
    <DatePickerComponent
      label="Date of Birth"
      name="dateOfBirth"
      value={data.dateOfBirth}
      onChange={handleChange}
    />{" "}
    <NrcNumberComponent
      name="nrcNumber"
      value={data.nrcNumber}
      onChange={handleChange}
    />{" "}
    <InputComponent
      label="Gender"
      name="gender"
      value={data.gender}
      onChange={handleChange}
    />
    {/* CONTACT & ADDRESS (Step 2) */}{" "}
    <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
        Contact & Address{" "}
    </h3>{" "}
    <InputComponent name="email" value={data.email} onChange={handleChange} />{" "}
    <ContactComponent
      name="phoneNumber"
      value={data.phoneNumber}
      onChange={handleChange}
    />{" "}
    <AddressComponent
      name="residentialAddress"
      value={data.residentialAddress}
      onChange={handleChange}
    />{" "}
    <InputComponent
      label="Emergency Contact Name"
      name="emergencyContactName"
      value={data.emergencyContactName}
      onChange={handleChange}
    />{" "}
    <ContactComponent
      label="Emergency Contact Phone"
      name="emergencyContactPhone"
      value={data.emergencyContact}
      onChange={handleChange}
    />
    {/* STUDENT VERIFICATION (Step 3) */}{" "}
    <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
        Student Verification{" "}
    </h3>{" "}
    <InputComponent
      label="Name of Institution"
      name="nameOfInstitution"
      value={data.nameOfInstitution}
      onChange={handleChange}
    />{" "}
    <InputComponent
      label="Program of Study"
      name="programOfStudy"
      value={data.programOfStudy}
      onChange={handleChange}
    />{" "}
    <FileUploadComponent
      label="Student ID Card"
      name="studentIdCard"
      value={data.studentIdCard}
      onChange={handleChange}
    />
    {/* PASSWORD (Step 4) */}{" "}
    <h3 className="font-semibold border-b pb-2 pt-4 text-lg">Password</h3>{" "}
    <PasswordComponent
      name="password"
      value={data.password}
      onChange={handleChange}
    />{" "}
    <ConfirmPasswordComponent
      name="confirmPassword"
      value={data.confirmPassword}
      onChange={handleChange}
    />
     {" "}
  </form>
);

// 🔑 SUB-COMPONENT: Renders fields specific to the LANDLORD form
const LandlordFields = ({ data, handleChange }) => (
  <form className="space-y-6">
    {/* LANDLORD PERSONAL DETAILS / HOSTEL DETAILS (Step 1) */}{" "}
    <h3 className="font-semibold border-b pb-2 text-lg">Landlord Details</h3>{" "}
    <InputComponent
      label="Landlord Full Name"
      name="landlordName"
      value={data.landlordName}
      onChange={handleChange}
    />{" "}
    <NrcNumberComponent
      name="landlordNrcNumber"
      value={data.landlordNrcNumber}
      onChange={handleChange}
    />
    <InputComponent
      label="Contact Email"
      name="landlordEmail"
      value={data.landlordEmail}
      onChange={handleChange}
    />
    <AddressComponent
      label="Residential Address"
      name="landlordResidentialAddress"
      value={data.landlordResidentialAddress}
      onChange={handleChange}
    />
    {/* HOSTEL DETAILS */}{" "}
    <h3 className="font-semibold border-b pb-2 pt-4 text-lg">Hostel Details</h3>{" "}
    <InputComponent
      label="Hostel Name"
      name="hostelName"
      value={data.hostelName}
      onChange={handleChange}
    />{" "}
    <AddressComponent
      label="Hostel Location"
      name="hostelLocation"
      value={data.hostelLocation}
      onChange={handleChange}
    />
    {/* CONTACTS */}{" "}
    <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
      Hostel Contacts
    </h3>{" "}
    <ContactComponent
      label="Hostel Phone Number"
      name="hostelPhoneNumber"
      value={data.hostelPhoneNumber}
      onChange={handleChange}
    />{" "}
    <InputComponent
      label="Hostel Email"
      name="hostelEmail"
      value={data.hostelEmail}
      onChange={handleChange}
    />
    {/* SECURE ACCOUNT (Step 4) */}{" "}
    <h3 className="font-semibold border-b pb-2 pt-4 text-lg">Secure Account</h3>
    {/* 🔑 SIGNATURE PREVIEW: For review only */}
    <SignaturePreviewComponent value={data.landlordSignature} />{" "}
    <PasswordComponent
      label="Password"
      name="landlordPassword"
      value={data.landlordPassword}
      onChange={handleChange}
    />{" "}
    <ConfirmPasswordComponent
      name="landlordConfirmPassword"
      value={data.landlordConfirmPassword}
      onChange={handleChange}
    />
     {" "}
  </form>
);

// 🔑 MAIN COMPONENT: Now accepts a 'role' prop
export default function ConfirmationModalComponent({
  isOpen,
  onClose,
  data, // Contains formData
  handleChange, // Function to update formData
  onConfirm, // Final submit action
  role, // 'tenant' or 'landlord'
}) {
  if (!isOpen || !role || !MODAL_CONFIG[role]) return null;

  const config = MODAL_CONFIG[role];
  const FieldsComponent = role === "tenant" ? TenantFields : LandlordFields;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {" "}
      <DialogContent className="flex flex-col gap-0 overflow-y-visible p-0 sm:max-w-xl [&>button:last-child]:top-3.5">
        {" "}
        <DialogHeader className="contents space-y-0 text-left">
          {" "}
          <DialogTitle className="border-b px-6 py-4 text-xl font-bold">
            {config.title} {/* DYNAMIC TITLE */}{" "}
          </DialogTitle>{" "}
        </DialogHeader>{" "}
        <div className="max-h-[70vh] overflow-y-auto px-6 pt-4 pb-6">
          {" "}
          <p className="text-sm text-muted-foreground mb-6">
            {config.bodyText} {/* DYNAMIC BODY TEXT */}{" "}
          </p>
          {/* DYNAMIC FIELD RENDERING */}
          <FieldsComponent data={data} handleChange={handleChange} />{" "}
        </div>{" "}
        <DialogFooter className="border-t px-6 py-4">
          {" "}
          <Button type="button" variant="secondary" onClick={onClose}>
            Edit Details{" "}
          </Button>{" "}
          <Button type="button" onClick={onConfirm} className="default">
            <CheckIcon size={16} className="mr-2" /> Submit Details{" "}
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}
