import React from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
// Assuming FileUploadComponent handles a single file upload
import FileUploadComponent from "@/components/FileUploadComponent";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function StepFourRulesTerms({
  formData,
  handleChange,
  handleCustomChange,
}) {
  // Handler for single proof of ownership file upload
  const handleProofOfOwnershipUpload = (fileData) => {
    // fileData should be a single file object or Data URL
    handleCustomChange("proofOfOwnershipUrl", fileData);
  };

  return (
    <div className="space-y-8">
      {/* Hostel Rules Input */}
      <div className="space-y-4">
        <Label className="text-base font-semibold" htmlFor="hostelRules">
          Hostel Rules
        </Label>
        <p className="text-sm text-muted-foreground">
          List your key operational rules (e.g., quiet hours, visitor policy,
          cleaning schedule).
        </p>
        <Textarea
          id="hostelRules"
          name="hostelRules"
          value={formData.hostelRules}
          onChange={handleChange}
          placeholder="Use bullet points or separate lines for clarity."
          rows={6}
          required
        />
      </div>

      {/* Terms & Conditions Input */}
      <div className="space-y-4">
        <Label className="text-base font-semibold" htmlFor="termsAndConditions">
          Terms & Conditions
        </Label>
        <p className="text-sm text-muted-foreground">
          Define the legal and financial terms for residency (e.g., damage
          deposits, cancellation policy).
        </p>
        <Textarea
          id="termsAndConditions"
          name="termsAndConditions"
          value={formData.termsAndConditions}
          onChange={handleChange}
          placeholder="Outline payment terms, liability, and tenant obligations."
          rows={6}
          required
        />
      </div>

      {/* Proof of Ownership Upload */}
      <div className="space-y-4 pt-4 border-t">
        <Label className="text-base font-semibold">Proof of Ownership</Label>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Required for Verification</AlertTitle>
          <AlertDescription>
            This document (e.g., Title Deed, Council Permit, Lease Agreement) is
            mandatory to verify your right to manage the property.
          </AlertDescription>
        </Alert>

        <FileUploadComponent
          name="proofOfOwnershipUrl"
          file={formData.proofOfOwnershipUrl}
          onFileChange={handleProofOfOwnershipUpload}
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          required
        />
      </div>
    </div>
  );
}
