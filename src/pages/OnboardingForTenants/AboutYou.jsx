import React from "react";
import FileUploadComponent from "../../components/FileUploadComponent";

export default function AboutYou() {
  return (
    <div className="flex flex-col items-center">
      <div className="mx-3 my-4">
        <FileUploadComponent />
      </div>
    </div>
  );
}
