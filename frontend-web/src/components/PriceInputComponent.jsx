// src/components/PriceInputComponent.jsx

import { useId } from "react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function PriceInputComponent({
  label, // 🔑 To display the form label (e.g., "Hostel Price")
  name, // 🔑 To identify the field in the form data
  value, // 🔑 The current price value from form state
  onChange, // 🔑 The handler to update the parent state
  startAddOn = "K", // Default start symbol (Kwacha)
  endAddOn = "ZMW", // Default end symbol (Zambian Kwacha)
  placeholder = "750",
}) {
  const id = useId();

  // 📝 Helper function to ensure the value is a string (Input expects string)
  const displayValue =
    value === null || value === undefined ? "" : String(value);

  // 📝 Function to handle input changes and pass them up to the parent form
  const handleInputChange = (e) => {
    // ⚠️ IMPORTANT: You may want to add validation/formatting logic here later
    // For now, we pass the raw value up.
    onChange(e);
  };

  return (
    <div className="*:not-first:mt-2">
      {/* 1. Dynamic Label */}
      <Label htmlFor={id}>{label}</Label>

      <div className="relative flex rounded-md shadow-xs">
        {/* 2. Start Add-on */}
        <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground text-sm">
          {startAddOn}
        </span>

        {/* 3. Controlled Input */}
        <Input
          className="-me-px rounded-e-none ps-6 shadow-none"
          id={id}
          name={name} // 🔑 Pass the name for the onChange handler
          value={displayValue} // 🔑 Controlled value
          onChange={handleInputChange} // 🔑 Controlled handler
          placeholder={placeholder}
          type="number" // 💡 Use type="number" for prices
        />

        {/* 4. End Add-on */}
        <span className="-z-10 inline-flex items-center rounded-e-md border text-muted-foreground bg-background px-3 text-muted-foreground text-sm">
          {endAddOn}
        </span>
      </div>
    </div>
  );
}
