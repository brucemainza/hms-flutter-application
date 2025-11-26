import React from "react";
import PasswordComponent from "../../components/PasswordComponent";
import ConfirmPasswordComponent from "../../components/ConfirmPasswordComponent";
// import { AlertCircleIcon } from "lucide-react";

export default function CreatePassword({ formData, handleChange }) {
  // Passwords do not match if confirm password has a value and it's not the same as password

  // const passwordsDoNotMatch = formData. confirmPassword && formData.password !== formData. confirmPassword;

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
        <ConfirmPasswordComponent
          label="Confirm Password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
        />
      </div>
      <div className="mx-3 my-2 w-full"></div>
    </div>
  );
}
