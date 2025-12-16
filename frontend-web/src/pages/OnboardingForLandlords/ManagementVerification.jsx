import React from "react";
import InputComponent from "../../components/InputComponent";
import ContactComponent from "../../components/ContactComponent";
import MultiDocUploadComponent from "../../components/MultiDocUploadComponent";
import AddressComponent from "../../components/AddressComponent";

export default function ManagementVerification({
  formData,
  handleChange,
  handleArrayChange,
}) {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <InputComponent
          label="Caretaker Name"
          name="caretakerName" // Matches key in parent formData
          value={formData.caretakerName}
          onChange={handleChange}
          placeholder="Mary Phiri"
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <ContactComponent
          label="Caretaker Phone Number"
          name="caretakerPhoneNumber"
          value={formData.caretakerPhoneNumber}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <MultiDocUploadComponent
          label="Proof of Hostel Ownership (E.g. Title Deeds, etc.)"
          name="proofOfOwnership"
          value={formData.proofOfOwnership}
          onFilesChange={handleArrayChange}
          maxFiles={3} // Customize limits for this specific use case
          maxSizeMB={5}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <AddressComponent
          label="Hostel Rules"
          name="hostelRules"
          value={formData.hostelRules}
          onChange={handleChange}
          placeholder="E.g:
          1. No loud music after 10 PM.
          2. Visitors must sign in at the front desk.
          3. Keep common areas clean.
          4. No smoking inside the hostel."
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <AddressComponent
          label="Hostel Terms and Conditions"
          name="hostelTermsAndConditions"
          value={formData.hostelTermsAndConditions}
          onChange={handleChange}
          placeholder="E.g:
          Rent is due on the 1st of each month. A late fee of 5% applies after the 5th. Tenants must provide a 30-day notice before moving out. No illegal activities on the premises."
        />
      </div>
    </div>
  );
}
