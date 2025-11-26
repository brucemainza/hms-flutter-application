import React from "react";
import FileUploadComponent from "../../components/FileUploadComponent";
import InputComponent from "../../components/InputComponent";
import DatePickerComponent from "../../components/DatePickerComponent";
import RadioCard2 from "../../components/RadioCard2";
import NrcNumberComponent from "../../components/NrcNumberComponent";
import { Label } from "../../components/ui/label";

export default function AboutYou({ formData, handleChange }) {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <FileUploadComponent
          name="profilePic" // Matches key in parent formData
          label="Profile Picture"
          value={formData.profilePic}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Full Name"
          name="fullName" // Matches key in parent formData
          value={formData.fullName}
          onChange={handleChange}
          placeholder="Jane Doe"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <DatePickerComponent
          label="Date of Birth"
          name="dateOfBirth" // Matches key in parent formData
          value={formData.dateOfBirth}
          onChange={handleChange}
        />
      </div>

      <div className="mx-3 my-2 w-full">
        <NrcNumberComponent
          label="NRC Number"
          name="nrcNumber"
          value={formData.nrcNumber}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <RadioCard2
          label="Gender"
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          options={[
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
          ]}
        />
      </div>
    </div>
  );
}
