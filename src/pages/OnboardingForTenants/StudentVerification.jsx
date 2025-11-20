import React from "react";
import InputComponent2 from "../../components/InputComponent2";
import InputComponent3 from "../../components/InputComponent3";
import { Label } from "../../components/ui/label";
import FileUploadComponent from "../../components/FileUploadComponent";

export default function StudentVerification() {
  return (
    <div className="flex flex-col items-center w-full my-5">
      <div className="mx-3 my-2 w-full">
        <InputComponent2 />
      </div>
      <div className="mx-3 my-2 w-full">
        <InputComponent3 />
      </div>
      <div className="mx-3 my-2 w-full">
        <Label>Upload Student ID</Label>
        <FileUploadComponent />
      </div>
    </div>
  );
}
