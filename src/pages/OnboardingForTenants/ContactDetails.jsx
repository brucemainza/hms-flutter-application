import React from "react";
import InputComponent from "../../components/InputComponent";
import AddressComponent from "../../components/AddressComponent";
import ContactComponent from "../../components/ContactComponent";
import EmergencyContactComponent from "../../components/EmergencyContactComponent";

export default function ContactDetails({ formData, handleChange }) {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Email Address"
          name="email" // Matches key in parent formData
          value={formData.email}
          onChange={handleChange}
          placeholder="janedoe@gmail.com"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <ContactComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <AddressComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Emergency Contact Name"
          name="emergencyContactName" // Matches key in parent formData
          value={formData.emergencyContactName}
          onChange={handleChange}
          placeholder="John Doe"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <EmergencyContactComponent />
      </div>
    </div>
  );
}
