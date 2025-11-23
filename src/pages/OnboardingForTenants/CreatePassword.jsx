import React from "react";
import PasswordComponent from "../../components/PasswordComponent";
import ConfirmPasswordComponent from "../../components/ConfirmPasswordComponent";

export default function CreatePassword() {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <PasswordComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <ConfirmPasswordComponent />
      </div>
    </div>
  );
}
