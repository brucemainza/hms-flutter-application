import React from "react";
import InputComponent from "../../components/InputComponent";
import AddressComponent from "../../components/AddressComponent";
import MultiFileUploadComponent from "../../components/MultiFileUploadComponent";
import InputWithTags from "../../components/InputWithTags"; // 🔑 NEW IMPORT
import RadioCard2 from "../../components/RadioCard2";
import PriceInputComponent from "../../components/PriceInputComponent";

export default function HostelInformation({
  formData,
  handleChange,
  handleArrayChange,
}) {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Hostel Name"
          name="hostelName" // Matches key in parent formData
          value={formData.hostelName}
          onChange={handleChange}
          placeholder="Kalingalinga Hostels"
          type="text"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <AddressComponent
          label="Hotel Address"
          name="hostelAddress"
          value={formData.hostelAddress}
          onChange={handleChange}
          placeholder="Kalingalinga 1168"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <MultiFileUploadComponent
          label="Hostel Images ( maximum file upload: 6 )" // 🔑 Pass the label here
          name="hostelImages"
          value={formData.hostelImages}
          onFilesChange={handleArrayChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <AddressComponent
          label="Hotel Features"
          name="hostelFeatures"
          value={formData.hostelFeatures}
          onChange={handleChange}
          placeholder="E.g: 
          - Female boarding hostel
          - 5 rooms, 4 people per room
          - 24 hrs water supply
          - furnished rooms
          - laundry services
          - spacious parking area
          - common kitchen
          "
        />
      </div>
      <div className="mx-3 my-2 w-full">
        {/* 🔑 Component to handle tag input */}
        <InputWithTags
          label="Hostel Feature Tags"
          name="hostelFeatureTags" // Field name in formData
          // 🔑 Pass the current value from state
          value={formData.hostelFeatureTags}
          // 🔑 Pass the array handler function
          onTagsChange={handleArrayChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <RadioCard2
          label="Hostel Gender"
          name="hostelGender"
          value={formData.hostelGender}
          onChange={handleChange}
          options={[
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
            { value: "Co-boarding", label: "Co-boarding" },
          ]}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <PriceInputComponent
          label="Hostel Price (Monthly)"
          name="hostelPrice" // 🔑 Should match the key in formData
          value={formData.hostelPrice}
          onChange={handleChange} // Reusing the generic handleChange from the parent
          // startAddOn="K" (Optional, uses default)
          // endAddOn="ZMW" (Optional, uses default)
        />
      </div>
    </div>
  );
}
