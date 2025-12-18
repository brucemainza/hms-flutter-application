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

// --- Inside ConfirmationModalComponent.jsx, replace the existing LandlordFields function ---

// 🔑 SUB-COMPONENT: Renders fields specific to the LANDLORD form (Updated for 3-Step Flow)
const LandlordFields = ({ data, handleChange }) => {
  // Determine primary payment method for display
  const isBank = data.paymentType === "bank";

  return (
    <div className="space-y-6">
      <form className="space-y-6">
        {/* Wrapping in <form> for semantic consistency */}
        {/* 1. PERSONAL DETAILS (Step 1) - NOW EDITABLE */}
        <h3 className="font-semibold border-b pb-2 text-lg">
          Personal Details
        </h3>
        <div className="flex flex-col gap-4">
          {/* Profile Picture is typically not edited here, or uses a FileUpload component */}
          {/* We use FileUploadComponent which is designed to be interactive */}
          <div className="col-span-2">
            <FileUploadComponent
              label="Profile Picture"
              name="profilePicUrl"
              value={data.profilePicUrl}
              onChange={handleChange}
            />
          </div>

          <InputComponent
            label="Full Name"
            name="fullName"
            value={data.fullName || ""}
            onChange={handleChange}
          />
          <InputComponent
            label="Email"
            name="email"
            value={data.email || ""}
            onChange={handleChange}
          />
          <ContactComponent
            label="Phone Number"
            name="phoneNumber"
            value={data.phoneNumber || ""}
            onChange={handleChange}
          />
          <NrcNumberComponent
            name="nrcNumber"
            value={data.nrcNumber || ""}
            onChange={handleChange}
          />
        </div>
        {/* 2. PAYMENT DETAILS (Step 2 - Global) - NOW EDITABLE */}
        <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
          Primary Payment Details ({isBank ? "Bank Account" : "Mobile Money"})
        </h3>
        {/* Note: The paymentType switch itself remains locked to prevent structural changes in the modal.
           Only the currently active fields are made editable. */}
        {isBank ? (
          <div className="grid grid-cols-2 gap-4">
            <InputComponent
              label="Bank Name"
              name="bankName"
              value={data.bankName || ""}
              onChange={handleChange} // <--- EDITABLE
            />
            <InputComponent
              label="Account Holder"
              name="accountHolderName"
              value={data.accountHolderName || ""}
              onChange={handleChange} // <--- EDITABLE
            />
            {/* Using InputComponent here, as SpacedInputComponent requires special handling, 
               but for quick review/edit, Input is usually fine. */}
            <InputComponent
              label="Account Number"
              name="bankAccountNumber"
              value={data.bankAccountNumber || ""}
              onChange={handleChange} // <--- EDITABLE
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {/* Network selection (a Select component) is complex to edit in a review modal, 
               so we display the chosen value as a read-only input for simplicity. */}
            <InputComponent
              readOnly
              label="Mobile Network (Locked)"
              value={data.mobileNetwork || "N/A"}
              // If the user must change this, they must use the 'Edit Details' button
            />
            <ContactComponent
              label="Mobile Money Number"
              name="mobileMoneyNumber"
              value={data.mobileMoneyNumber || ""}
              onChange={handleChange} // <--- EDITABLE
            />
            <InputComponent
              label="Account Name (Optional)"
              name="mobileAccountName"
              value={data.mobileAccountName || "N/A"}
              onChange={handleChange} // <--- EDITABLE
            />
          </div>
        )}
        {/* 3. SECURITY & SIGNATURE (Step 3) - NOW EDITABLE */}
        <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
          Security & Signature
        </h3>
        <div className="space-y-4">
          {/* Signature field is complex (Draw/Upload tabs) and should only be verified here.
             If they need to change the signature, they must go back to step 3. */}
          <SignaturePreviewComponent value={data.signatureUrl || ""} />

          {/* PASSWORD FIELDS: Fully Editable/Viewable */}
          <PasswordComponent
            name="password"
            label="Password"
            value={data.password || ""}
            onChange={handleChange}
          />
          <ConfirmPasswordComponent
            name="confirmPassword"
            value={data.confirmPassword || ""}
            onChange={handleChange}
          />
        </div>
      </form>
    </div>
  );
};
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
