import React from "react";
import PasswordComponent from "../../components/PasswordComponent";
import ConfirmPasswordComponent from "../../components/ConfirmPasswordComponent";
import SignatureComponent from "../../components/SignatureComponent";
import { AlertCircleIcon } from "lucide-react"; // Import Alert Icon
import { Label } from "../../components/ui/label";

export default function SecureAccount({ formData, handleChange }) {
  // Check if passwords mismatch ONLY if both fields have content
  const passwordsDoNotMatch =
    formData.landlordConfirmPassword &&
    formData.landlordPassword !== formData.landlordConfirmPassword;

  const handleSignatureSave = (signatureData) => {
    // We assume the signature data is saved under 'landlordSignature'
    handleChange({
      target: {
        name: "landlordSignature",
        value: signatureData,
      },
    });

    // 🔑 [CHANGE] ADD NULL CHECK before calling substring()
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
  };
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full mt-4">
        {/* We use *:not-first:mt-2 class on the parent of the whole form */}
        {/* We wrap the signature component in a div to manage external margin */}
        <div className="*:not-first:mt-2">
          <Label>Digital Signature</Label>
          <SignatureComponent onSaveSignature={handleSignatureSave} />
        </div>
      </div>
      <div className="mx-3 my-2 w-full">
        <PasswordComponent
          label="Password"
          name="landlordPassword"
          value={formData.landlordPassword}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        {" "}
        <ConfirmPasswordComponent
          label="Confirm Password"
          name="landlordConfirmPassword"
          value={formData.landlordConfirmPassword}
          onChange={handleChange}
        />
        {/* Mismatch Feedback */}{" "}
        {passwordsDoNotMatch && (
          <p className="mt-3 flex  items-center gap-1 text-sm text-destructive-foreground font-medium ">
            <AlertCircleIcon size={16} />
            Passwords do not match.{" "}
          </p>
        )}{" "}
      </div>
    </div>
  );
}
