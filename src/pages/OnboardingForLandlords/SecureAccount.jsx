import React, { useCallback } from "react"; // 🔑 Import useCallback!
import PasswordComponent from "../../components/PasswordComponent";
import ConfirmPasswordComponent from "../../components/ConfirmPasswordComponent";
import SignatureComponent from "../../components/SignatureComponent";
import { AlertCircleIcon } from "lucide-react";
import { Label } from "../../components/ui/label";

export default function SecureAccount({ formData, handleChange }) {
  const passwordsDoNotMatch =
    formData.landlordConfirmPassword &&
    formData.landlordPassword !== formData.landlordConfirmPassword;

  // 🔑 WRAP THE HANDLER IN useCallback TO ENSURE IT'S STABLE
  const handleSignatureSave = useCallback(
    (signatureData) => {
      // We assume the signature data is saved under 'landlordSignature'
      handleChange({
        target: {
          name: "landlordSignature",
          value: signatureData,
        },
      });

      if (signatureData) {
        console.log(
          "Signature data received by SecureAccount:",
          signatureData.substring(0, 50) + "..."
        );
      } else {
        console.log(
          "Signature data received by SecureAccount: null (Signature cleared or not yet drawn)"
        );
      }
    },
    [handleChange]
  ); // 🔑 DEPENDENCY ARRAY: depends on the stable handleChange prop

  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full mt-4">
        <div className="*:not-first:mt-2">
          <Label>Digital Signature</Label>
          {/* PASS THE STABLE CALLBACK */}
          <SignatureComponent onSaveSignature={handleSignatureSave} />
        </div>
      </div>
      {/* ... rest of the component (Password fields) ... */}
      <div className="mx-3 my-2 w-full">
        <PasswordComponent
          label="Password"
          name="landlordPassword"
          value={formData.landlordPassword}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        <ConfirmPasswordComponent
          label="Confirm Password"
          name="landlordConfirmPassword"
          value={formData.landlordConfirmPassword}
          onChange={handleChange}
        />
        {/* Mismatch Feedback */}
        {passwordsDoNotMatch && (
          <p className="mt-3 flex items-center gap-1 text-sm text-destructive-foreground font-medium ">
            <AlertCircleIcon size={16} />
            Passwords do not match.
          </p>
        )}
      </div>
    </div>
  );
}
