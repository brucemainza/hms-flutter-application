import React from "react";
import FileUploadComponent from "../../components/FileUploadComponent";
import InputComponent from "../../components/InputComponent";
import NrcNumberComponent from "../../components/NrcNumberComponent";
import ContactComponent from "../../components/ContactComponent";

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
        <ContactComponent
          label="Phone Number"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Email Address"
          name="email" // Matches key in parent formData
          value={formData.email}
          onChange={handleChange}
          placeholder="janedoe@gmail.com"
          type="email"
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
    </div>
  );
}
