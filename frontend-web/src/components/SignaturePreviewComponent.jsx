// SignaturePreviewComponent.jsx

import { Label } from "./ui/label";
import React from "react";

/**
 * Renders a read-only preview of the base64 signature data.
 * This is used inside the ConfirmationModal for review purposes.
 * @param {object} props
 * @param {string | null} props.value - The base64 signature image string.
 */
const SignaturePreviewComponent = ({ value }) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="signature-preview">Digital Signature</Label>
      <div
        id="signature-preview"
        className="w-full h-50 border border-border rounded-md p-2 flex items-center justify-center bg-muted"
      >
        {" "}
        {value &&
        typeof value === "string" &&
        value.startsWith("data:image") ? (
          <img
            src={value}
            alt="Digital Signature Preview"
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <span className="text-sm text-muted-foreground">
              No signature provided{" "}
          </span>
        )}
        {" "}
      </div>
    </div>
  );
};

export default SignaturePreviewComponent;
