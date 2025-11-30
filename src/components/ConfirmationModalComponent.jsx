// ConfirmationModalComponent.jsx - NEW IMPLEMENTATION

"use client";

import { CheckIcon } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose, // Keep DialogClose for the 'Edit' button functionality
} from "./ui/dialog";

// 🆕 Import all the field components you need to display
import InputComponent from "./InputComponent"; // For Full Name, Institution, Program, Emergency Contact Name
import DatePickerComponent from "./DatePickerComponent";
import NrcNumberComponent from "./NrcNumberComponent";
import ContactComponent from "./ContactComponent"; // For Phone/Emergency Phone
import EmailComponent from "./EmailComponent";
import PasswordComponent from "./PasswordComponent";
import ConfirmPasswordComponent from "./ConfirmPasswordComponent";
import AddressComponent from "./AddressComponent";
import FileUploadComponent from "./FileUploadComponent"; // For Student ID upload
// Note: We might need a separate component for the Gender RadioGroup if you don't have one.

// 1. UPDATE: Accept ALL necessary props from the parent Form component
export default function ConfirmationModalComponent({
  isOpen,
  onClose,
  data, // Contains formData
  handleChange, // Function to update formData
  onConfirm, // Final submit action
  // We don't need 'onConfirm' logic here if we use the final 'Submit Details' button.
}) {
  // If the dialog is not open, return null immediately
  if (!isOpen) return null;

  // We are using the main form's logic, so we don't need useId or local state here.

  // Note: We MUST pass ALL the data and handlers down to the imported components

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {/* Remove DialogTrigger */}
      <DialogContent className="flex flex-col gap-0 overflow-y-visible p-0 sm:max-w-xl [&>button:last-child]:top-3.5">
        <DialogHeader className="contents space-y-0 text-left">
          <DialogTitle className="border-b px-6 py-4 text-xl font-bold">
            Review Your Details
          </DialogTitle>
        </DialogHeader>

        {/* 6. NEW CONTENT: Display the collected data using all your components */}
        <div className="max-h-[70vh] overflow-y-auto px-6 pt-4 pb-6">
          <p className="text-sm text-muted-foreground mb-6">
            Please confirm that your information is correct. These details will
            be used in your hostel application.
          </p>

          <form className="space-y-6">
            {/* PERSONAL DETAILS (Step 1) */}
            <h3 className="font-semibold border-b pb-2 text-lg">
              Personal Details
            </h3>

            {/* FileUploadComponent needs careful handling. Assuming it takes name, value, and onChange */}
            <FileUploadComponent
              label="Profile Picture"
              name="profilePic"
              value={data.profilePic} // This should be the File object
              onChange={handleChange}
            />
            {/* Note: FileUploadComponent must be modified to show the preview based on the value passed */}

            {/* Full Name (Assuming InputComponent handles simple text) */}
            <InputComponent
              label="Full Name"
              name="fullName"
              value={data.fullName}
              onChange={handleChange}
            />

            <DatePickerComponent
              label="Date of Birth"
              name="dateOfBirth"
              value={data.dateOfBirth} // Assumes this is a Date object or string
              onChange={handleChange}
            />

            <NrcNumberComponent
              name="nrcNumber"
              value={data.nrcNumber}
              onChange={handleChange}
            />

            {/* Gender - Using a simple Input for now if RadioGroup component is complex */}
            <InputComponent
              label="Gender"
              name="gender"
              value={data.gender}
              onChange={handleChange}
            />

            {/* CONTACT & ADDRESS (Step 2) */}
            <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
              Contact & Address
            </h3>

            <InputComponent
              name="email"
              value={data.email}
              onChange={handleChange}
            />
            <ContactComponent
              name="phoneNumber"
              value={data.phoneNumber}
              onChange={handleChange}
            />
            <AddressComponent
              name="residentialAddress"
              value={data.residentialAddress}
              onChange={handleChange}
            />
            <InputComponent
              label="Emergency Contact Name"
              name="emergencyContactName"
              value={data.emergencyContactName}
              onChange={handleChange}
            />
            <ContactComponent
              label="Emergency Contact Phone"
              name="emergencyContactPhone"
              value={data.emergencyContactPhone}
              onChange={handleChange}
            />

            {/* STUDENT VERIFICATION (Step 3) */}
            <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
              Student Verification
            </h3>

            <InputComponent
              label="Name of Institution"
              name="nameOfInstitution"
              value={data.nameOfInstitution}
              onChange={handleChange}
            />
            <InputComponent
              label="Program of Study"
              name="programOfStudy"
              value={data.programOfStudy}
              onChange={handleChange}
            />
            {/* FileUploadComponent needs careful handling. Assuming it takes name, value, and onChange */}
            <FileUploadComponent
              label="Student ID Card"
              name="studentIdCard"
              value={data.studentIdCard} // This should be the File object
              onChange={handleChange}
            />
            {/* Note: FileUploadComponent must be modified to show the preview based on the value passed */}

            {/* PASSWORD (Step 4) */}
            <h3 className="font-semibold border-b pb-2 pt-4 text-lg">
              Password
            </h3>

            <PasswordComponent
              name="password"
              value={data.password}
              onChange={handleChange}
            />
            <ConfirmPasswordComponent
              name="confirmPassword"
              value={data.confirmPassword}
              onChange={handleChange}
            />
          </form>
        </div>

        {/* 7. UPDATE: Dialog Footer buttons */}
        <DialogFooter className="border-t px-6 py-4">
          {/* This button just closes the modal, allowing user to continue editing the fields they see */}
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>

          {/* This button triggers the final submission logic */}
          <Button type="button" onClick={onConfirm} className="default">
            <CheckIcon size={16} className="mr-2" /> Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
