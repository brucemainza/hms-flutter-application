import React from "react";
import InputComponent from "../../components/InputComponent";
import AddressComponent from "../../components/AddressComponent";
import ContactComponent from "../../components/ContactComponent";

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
          type="email"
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
        <AddressComponent
          label="Residential Address"
          name="residentialAddress"
          value={formData.residentialAddress}
          onChange={handleChange}
          placeholder="House 12, Nkwazi Close, Sunset Park Estate, Lusaka, Zambia"
        />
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
        <ContactComponent
          label="Emergency Contact"
          name="emergencyContact"
          value={formData.emergencyContact}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
