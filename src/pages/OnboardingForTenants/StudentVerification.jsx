import React from "react";
import InputComponent from "../../components/InputComponent";
import { Label } from "../../components/ui/label";
import FileUploadComponent from "../../components/FileUploadComponent";

export default function StudentVerification({ formData, handleChange }) {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Name of Institution"
          name="nameOfInstitution" // Matches key in parent formData
          value={formData.nameOfInstitution}
          onChange={handleChange}
          placeholder="The University of Zambia"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Program of Study"
          name="programOfStudy" // Matches key in parent formData
          value={formData.programOfStudy}
          onChange={handleChange}
          placeholder="Bachelor of Science in Computer Science"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <FileUploadComponent
          name="studentIdCard"
          label="Upload Student ID"
          value={formData.studentIdCard} // A different field in your parent state
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
