import React from "react";
import InputComponent from "@/components/InputComponent";
import ContactComponent from "@/components/ContactComponent";
import NrcNumberComponent from "@/components/NrcNumberComponent";
import FileUploadComponent from "@/components/FileUploadComponent";

export default function StepOnePersonal({ formData, handleChange }) {
  return (
    <div className="space-y-6">
      <FileUploadComponent
        label="Profile Picture"
        name="profilePicUrl"
        value={formData.profilePicUrl}
        onChange={handleChange} // <-- CHANGE: Use generic handleChange
        isOptional={true}
      />

      <InputComponent
        label="Full Name"
        name="fullName"
        value={formData.fullName}
        onChange={handleChange}
        required
      />

      <InputComponent
        label="Email Address"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        required
      />

      <ContactComponent
        label="Phone Number"
        name="phoneNumber"
        value={formData.phoneNumber}
        onChange={handleChange}
        required
      />

      <NrcNumberComponent
        label="NRC Number"
        name="nrcNumber"
        value={formData.nrcNumber}
        onChange={handleChange}
        required
      />
    </div>
  );
}
