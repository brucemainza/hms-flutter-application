import React from "react";
import InputComponent from "@/components/InputComponent";

import PriceInputComponent from "@/components/PriceInputComponent";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function StepTwoCapacityPricing({
  formData,
  handleChange,
  handleCustomChange,
}) {
  // Uses handleCustomChange for the Checkbox, which doesn't return an event object
  const handleToggleChange = (checked) => {
    handleCustomChange("allowCustomPaymentTerms", checked);
  };

  return (
    <div className="space-y-6">
      <InputComponent
        label="Total Bed Spaces"
        name="totalBedSpaces"
        value={formData.totalBedSpaces}
        onChange={handleChange}
        placeholder="e.g. 50"
        type="number" // Enforce numeric input
        min="1"
        required
      />

      {/* Uses PriceInputComponent for rent, assuming it handles ZMW formatting. 
        It uses the standard handleChange since it's just updating a value.
      */}
      <PriceInputComponent
        label="Default Monthly Rent (ZMW)"
        name="defaultMonthlyRent"
        value={formData.defaultMonthlyRent}
        onChange={handleChange}
        placeholder="e.g. 1500"
        required
      />

      {/* Toggle: Allow tenants to request custom payment terms */}
      <div className="flex items-start space-x-3 border p-4 rounded-lg bg-secondary/10">
        <Checkbox
          id="customTerms"
          name="allowCustomPaymentTerms"
          checked={formData.allowCustomPaymentTerms}
          onCheckedChange={handleToggleChange}
          className="mt-1" // Align checkbox with text
        />
        <div className="space-y-1 leading-none">
          <Label htmlFor="customTerms" className="text-sm font-medium">
            Allow Custom Payment Terms
          </Label>
          <p className="text-sm text-muted-foreground">
            Tenants can submit requests to pay monthly or per term (optional).
          </p>
        </div>
      </div>
    </div>
  );
}
