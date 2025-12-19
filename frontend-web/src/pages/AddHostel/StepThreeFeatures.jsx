import React from "react";
import InputComponent from "@/components/InputComponent";
import ContactComponent from "@/components/ContactComponent"; // For caretaker phone number
// Assuming MultiFileUploadComponent handles the upload and updates an array of file URLs/Data URLs
import MultiFileUploadComponent from "@/components/MultiFileUploadComponent";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function StepThreeFeatures({
  formData,
  handleChange,
  handleCustomChange,
}) {
  // Handler for image array update, specifically using handleCustomChange
  const handleImageUpload = (fileArray) => {
    // fileArray should be an array of files or data URLs
    handleCustomChange("hostelImages", fileArray);
  };

  return (
    <div className="space-y-8">
      {/* Hostel Images */}
      <div className="space-y-4">
        <Label className="text-base font-semibold">
          Hostel Images (Maximum 5)
        </Label>
        <p className="text-sm text-muted-foreground">
          Upload clear photos of the rooms, common areas, and exterior.
        </p>
        <MultiFileUploadComponent
          maxFiles={5}
          files={formData.hostelImages}
          onFilesChange={handleImageUpload}
        />
      </div>

      {/* Hostel Features (Textarea for detailed description) */}
      <div className="space-y-4">
        <Label className="text-base font-semibold">
          Hostel Features & Amenities
        </Label>
        <p className="text-sm text-muted-foreground">
          Provide a brief, detailed description of what your hostel offers
          (e.g., security, dining, cleaning services).
        </p>
        <Textarea
          name="hostelFeatures"
          value={formData.hostelFeatures}
          onChange={handleChange}
          placeholder="Describe your unique selling points."
          rows={5}
        />
      </div>

      {/* Caretaker Details (Optional but recommended) */}
      <div className="space-y-4 pt-4 border-t">
        <Label className="text-base font-semibold">
          On-site Caretaker Details
        </Label>
        <p className="text-sm text-muted-foreground">
          Provide the primary contact for on-site management.
        </p>

        <InputComponent
          label="Caretaker Name"
          name="caretakerName"
          value={formData.caretakerName}
          onChange={handleChange}
          placeholder="Caretaker's full name"
          isOptional={true}
        />

        <ContactComponent
          label="Caretaker Phone Number"
          name="caretakerPhoneNumber"
          value={formData.caretakerPhoneNumber}
          onChange={handleChange}
          placeholder="09XXXXXXXX"
          isOptional={true}
        />
      </div>

      {/* NOTE: 'Feature tags' (e.g., WiFi, Solar) are omitted for now, 
        as they require a dedicated 'InputWithTags' or multi-select component, 
        but we can add a simple text input if needed. The primary description covers it.
      */}
    </div>
  );
}
