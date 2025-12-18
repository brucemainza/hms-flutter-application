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
  handleFileChange,
}) {
  // Create a handler that wraps the parent's handleFileChange
  // The SignatureComponent expects a single function 'onSaveSignature' that takes the dataURL.
  // We need to pass the field name ('signatureUrl') and the dataURL to the parent's handler.
  const handleSignatureSave = (signatureDataURL) => {
    // signatureDataURL is the base64/data URL string of the image
    handleFileChange("signatureUrl", signatureDataURL);
  };

  return (
    <div className="space-y-6">
      {/* 🛑 CORRECTED PROP NAME: from 'onChange' to 'onSaveSignature' */}
      <SignatureComponent
        label="Digital Signature"
        helperText="This signature will be used on all automated rental contracts."
        name="signatureUrl" // The name prop is likely ignored by the SignatureComponent but good practice
        value={formData.signatureUrl} // The value prop is likely used for initial display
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
