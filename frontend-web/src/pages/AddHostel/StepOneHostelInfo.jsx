import React from "react";
import InputComponent from "@/components/InputComponent";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function StepOneHostelInfo({
  formData,
  handleChange,
  handleCustomChange,
}) {
  const handleGenderChange = (value) => {
    handleCustomChange("hostelGender", value);
  };

  const handleUniversityChange = (value) => {
    handleCustomChange("targetUniversity", value);
  };

  return (
    <div className="space-y-6">
      <InputComponent
        label="Hostel Name"
        name="hostelName"
        value={formData.hostelName}
        onChange={handleChange}
        placeholder="e.g. The Hive, Great North Lodge"
        required
      />
      <InputComponent
        label="Hostel Address"
        name="hostelAddress"
        value={formData.hostelAddress}
        onChange={handleChange}
        placeholder="Physical address or closest landmark"
        required
      />

      {/* Target University Select */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="targetUniversity">Target University</Label>
        <Select
          name="targetUniversity"
          value={formData.targetUniversity || ""}
          onValueChange={handleUniversityChange}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Select primary university target" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="UNZA">University of Zambia (UNZA)</SelectItem>
            <SelectItem value="CBU">Copperbelt University (CBU)</SelectItem>
            <SelectItem value="ZCAS">ZCAS University</SelectItem>
            {/* Add more universities as needed */}
          </SelectContent>
        </Select>
      </div>

      {/* Hostel Gender Select */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="hostelGender">Hostel Gender Policy</Label>
        <Select
          name="hostelGender"
          value={formData.hostelGender}
          onValueChange={handleGenderChange}
          required
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Male">Male Only</SelectItem>
            <SelectItem value="Female">Female Only</SelectItem>
            <SelectItem value="Co-boarding">Co-boarding (Mixed)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
