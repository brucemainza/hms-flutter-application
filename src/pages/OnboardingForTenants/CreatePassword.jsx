import React from "react";
import PasswordComponent from "../../components/PasswordComponent";
import ConfirmPasswordComponent from "../../components/ConfirmPasswordComponent";
import { AlertCircleIcon } from "lucide-react"; // Import Alert Icon

export default function CreatePassword({ formData, handleChange }) {
  // Check if passwords mismatch ONLY if both fields have content
  const passwordsDoNotMatch =
    formData.confirmPassword && formData.password !== formData.confirmPassword;

  console.log(formData.password);
  console.log(formData.confirmPassword);
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <PasswordComponent
          name="password"
          value={formData.password}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full">
        {" "}
        <ConfirmPasswordComponent
          label="Confirm Password"
          name="confirmPassword"
          value={formData.confirmPassword}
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
      <div className="mx-3 my-2 w-full"></div>
    </div>
  );
}
