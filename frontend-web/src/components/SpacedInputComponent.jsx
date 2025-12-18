"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * A custom input component for long numbers (like account numbers) that formats
 * the display value with spaces for better legibility while keeping the raw value
 * clean for form state/submission.
 *
 * @param {object} props
 * @param {string} props.label - The label text for the input.
 * @param {string} props.name - The name attribute for the form data (raw value).
 * @param {string} props.value - The raw, unformatted value from the parent state.
 * @param {function} props.onChange - The parent's generic change handler.
 * @param {boolean} props.required - Whether the field is required.
 * @param {string} [props.pattern='4'] - The number of digits per group (e.g., '4' for 1234 5678).
 */
export default function SpacedInputComponent({
  label,
  name,
  value,
  onChange,
  required = false,
  pattern = "4", // Default to 4 digits per group
  ...props
}) {
  // State for the formatted value displayed in the input field
  const [displayValue, setDisplayValue] = useState("");
  const groupSize = parseInt(pattern, 10);

  // Function to format the raw value (e.g., '12345678' -> '1234 5678')
  const formatAccountNumber = useCallback(
    (raw) => {
      // 1. Remove all non-digits
      const digitsOnly = raw.replace(/\D/g, "");

      // 2. Insert spaces every 'groupSize' digits
      return (
        digitsOnly.match(new RegExp(`.{1,${groupSize}}`, "g"))?.join(" ") ||
        digitsOnly
      );
    },
    [groupSize]
  );

  // Effect to update the display value when the raw value changes from parent state
  useEffect(() => {
    if (value) {
      setDisplayValue(formatAccountNumber(value));
    } else {
      setDisplayValue("");
    }
  }, [value, formatAccountNumber]);

  // Local handler for user input
  const handleInputChange = (e) => {
    const rawInput = e.target.value;

    // 1. Clean the raw input (remove spaces, hyphens, etc.)
    const cleanedValue = rawInput.replace(/\s/g, "").replace(/\D/g, "");

    // 2. Pass the RAW value back to the parent form handler
    onChange({ target: { name: name, value: cleanedValue } });

    // The useEffect hook will automatically update the displayValue
    // once the parent state (value prop) updates.
  };

  //className="flex flex-col gap-1.5
  return (
    <div className="flex flex-col gap-1.5 space-y-1.5">
      <Label htmlFor={name} required={required}>
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        type="text" // Use text type to allow formatted display
        inputMode="numeric" // Suggest numeric keyboard on mobile
        placeholder="e.g 1234 5678 9012"
        value={displayValue} // Use the formatted state for display
        onChange={handleInputChange} // Use the custom handler
        required={required}
        // Add a slight margin on the right to prevent the number from hitting the edge
        className=" placeholder:tracking-normal"
        {...props}
      />
      {/* Note: The raw, unformatted value is held in the parent formData */}
    </div>
  );
}
