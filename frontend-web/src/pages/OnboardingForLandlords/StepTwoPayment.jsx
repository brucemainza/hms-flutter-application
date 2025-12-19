import React from "react";
import TabsComponent from "@/components/TabsComponent";
// ✅ New import: SpacedInputComponent
import SpacedInputComponent from "@/components/SpacedInputComponent";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import InputComponent from "@/components/InputComponent";
import ContactComponent from "@/components/ContactComponent";

export default function StepTwoPayment({
  formData,
  handleChange,
  handleCustomChange,
}) {
  const isBank = formData.paymentType === "bank";
  // 🛑 Removed state check: const isCard = formData.paymentType === "card";

  // Handler functions remain the same...
  const handleTabChange = (value) => {
    // If the currently selected paymentType was 'card', it will auto-switch to
    // the new default, which the parent state should handle (e.g., setting it to 'bank').
    handleCustomChange("paymentType", value);
  };

  const handleMobileNetworkChange = (value) => {
    handleCustomChange("mobileNetwork", value);
  };

  // 1. Define Content for Bank Account Tab
  const BankAccountContent = (
    <>
      <InputComponent
        label="Bank Name"
        name="bankName"
        value={formData.bankName}
        onChange={handleChange}
        required={isBank}
        placeholder=" e.g. ZANACO"
      />
      <InputComponent
        label="Account Holder Name"
        name="accountHolderName"
        value={formData.accountHolderName}
        onChange={handleChange}
        required={isBank}
        placeholder=" e.g. John Doe"
      />
      {/* ✅ REPLACED: InputComponent with SpacedInputComponent */}
      <SpacedInputComponent
        label="Account Number"
        name="bankAccountNumber"
        value={formData.bankAccountNumber}
        onChange={handleChange}
        required={isBank}
        pattern="3" // Use '3' for a common bank account pattern (e.g., 3-3-6 structure)
        placeholder=" e.g. 123 456 789 101 112 134"
      />
      {/* You can change pattern="3" to pattern="4" if you prefer 4-digit grouping */}
    </>
  );

  // 2. Define Content for Mobile Money Tab (required check simplified)
  const MobileMoneyContent = (
    <>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="mobileNetwork">Mobile Network</Label>
        <Select
          name="mobileNetwork"
          value={formData.mobileNetwork || ""}
          onValueChange={handleMobileNetworkChange}
          required={!isBank} // ✅ Simplified: required only when NOT Bank
        >
          <SelectTrigger>
            <SelectValue placeholder="Select network" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MTN">MTN</SelectItem>
            <SelectItem value="Airtel">Airtel</SelectItem>
            <SelectItem value="Zamtel">Zamtel</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ContactComponent
        label="Mobile Money Number"
        name="mobileMoneyNumber"
        value={formData.mobileMoneyNumber}
        onChange={handleChange}
        required={!isBank} // ✅ Simplified: required only when NOT Bank
      />
      <InputComponent
        label="Account Name"
        name="mobileAccountName"
        value={formData.mobileAccountName}
        onChange={handleChange}
        isOptional={true}
        placeholder="John Doe"
      />
    </>
  );

  // 3. Define the Tabs Configuration Array (Removed 'card' tab)
  const paymentTabs = [
    {
      value: "bank",
      label: "Bank Account",
      content: BankAccountContent,
    },
    {
      value: "mobile-money",
      label: "Mobile Money",
      content: MobileMoneyContent,
    },
  ];

  return (
    <div className="space-y-6">
      <TabsComponent
        tabs={paymentTabs}
        value={formData.paymentType}
        onValueChange={handleTabChange}
      />
    </div>
  );
}
