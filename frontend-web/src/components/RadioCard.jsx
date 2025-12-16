// src/components/RadioCard.jsx - UPDATED FOR REUSABILITY

import { useId } from "react";
import React from "react";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

/**
 * A reusable component to display a list of options as interactive radio cards.
 *
 * @param {object[]} options - Array of options to display.
 * @param {string} options[].value - The unique value for the radio input.
 * @param {string} options[].label - The primary text displayed in the card.
 * @param {string} options[].description - The secondary text description.
 * @param {React.ReactNode} options[].icon - The SVG or icon component to display.
 * @param {string} value - The currently selected value.
 * @param {(value: string) => void} onValueChange - Handler to update the selected value.
 * @param {string} [defaultValue=""] - Optional default selected value.
 */
export default function RadioCard({
  options,
  value,
  onValueChange,
  defaultValue = "",
}) {
  const componentId = useId();

  return (
    <RadioGroup
      className="gap-2"
      value={value}
      onValueChange={onValueChange}
      defaultValue={defaultValue}
    >
      {options.map((option, index) => (
        // Radio card item
        <div
          key={option.value}
          className="relative flex w-auto items-start gap-2 rounded-md border border-input p-4 shadow-xs outline-none has-data-[state=checked]:border-primary/50"
        >
          {/* Radio button is styled to cover the whole card area for easy clicking */}
          <RadioGroupItem
            value={option.value}
            id={`${componentId}-${index}`}
            aria-describedby={`${componentId}-${index}-description`}
            className="order-1 after:absolute after:inset-0"
          />
          <div className="flex  grow items-center gap-3 w-auto ">
            {/* Dynamic Icon */}
            {option.icon}
            <div className="grid grow gap-2">
              {/* Dynamic Label */}
              <Label htmlFor={`${componentId}-${index}`}>{option.label}</Label>
              {/* Dynamic Description */}
              <p
                id={`${componentId}-${index}-description`}
                className="text-xs text-muted-foreground"
              >
                {option.description}
              </p>
            </div>
          </div>
        </div>
      ))}
    </RadioGroup>
  );
}

// ⚠️ IMPORTANT: You must update the import path for RadioCard in OnboardingUserType.jsx
// since its location is now likely: import RadioCard from "../components/RadioCard";
