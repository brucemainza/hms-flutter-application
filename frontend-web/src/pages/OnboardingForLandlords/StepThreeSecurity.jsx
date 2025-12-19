import React from "react";
import SignatureComponent from "@/components/SignatureComponent"; // ✅ CORRECTED: Using existing SignatureComponent
import PasswordComponent from "@/components/PasswordComponent";
import ConfirmPasswordComponent from "@/components/ConfirmPasswordComponent";

// Note: The handleFileChange function from the parent form is used here
// as it is designed to accept a field name and the resulting file URL/data,
// which the SignatureComponent will likely output.
export default function StepThreeSecurity({
  formData,
  handleChange,
  handleSignatureSave,
}) {
  return (
    <div className="space-y-6">
      {/* 🛑 CORRECTED PROP NAME: from 'onChange' to 'onSaveSignature' */}
      <SignatureComponent
        label="Digital Signature"
        helperText="This signature will be used on all automated rental contracts."
        name="signature" // The name prop is likely ignored by the SignatureComponent but good practice
        value={formData.signature} // The value prop is likely used for initial display
        onSaveSignature={handleSignatureSave} // ✅ Using the expected prop name
        required
      />

      <hr className="my-4" />

      <PasswordComponent
        label="Create Password"
        name="password"
        value={formData.password}
        onChange={handleChange}
        required
      />

      <ConfirmPasswordComponent
        name="confirmPassword"
        value={formData.confirmPassword}
        onChange={handleChange}
        passwordToMatch={formData.password}
        required
      />
    </div>
  );
}
