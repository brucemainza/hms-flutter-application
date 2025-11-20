import React from "react";
import EmailComponent from "../../components/EmailComponent";
import AddressComponent from "../../components/AddressComponent";
import ContactComponent from "../../components/ContactComponent";
import EmergencyContactComponent from "../../components/EmergencyContactComponent";

export default function ContactDetails() {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <EmailComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <ContactComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <AddressComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <EmergencyContactComponent />
      </div>
      <div className="mx-3 my-2 w-full">{/* <PasswordComponent /> */}</div>
    </div>
  );
}
