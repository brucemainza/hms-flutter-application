import React from "react";
import FileUploadComponent from "../../components/FileUploadComponent";
import InputComponent from "../../components/InputComponent";
import DatePickerComponent from "../../components/DatePickerComponent";
import RadioCard2 from "../../components/RadioCard2";
import PasswordComponent from "../../components/PasswordComponent";
import ConfirmPasswordComponent from "../../components/ConfirmPasswordComponent";
import { Label } from "../../components/ui/label";

export default function AboutYou() {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <Label>Profile Picture</Label>
        <FileUploadComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <InputComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <DatePickerComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <RadioCard2 />
      </div>
      <div className="mx-3 my-2 w-full">
        <PasswordComponent />
      </div>
      <div className="mx-3 my-2 w-full">
        <ConfirmPasswordComponent />
      </div>
    </div>
  );
}
