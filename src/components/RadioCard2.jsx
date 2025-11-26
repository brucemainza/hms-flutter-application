import { useId } from "react";

import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

export default function RadioCard2({
  label,
  name,
  value,
  onChange,
  options = [],
}) {
  const id = useId();

  // Adapt the onValueChange event from the UI component to the generic
  // onChange handler used by the main form.
  const handleValueChange = (selectedValue) => {
    onChange({
      target: {
        name: name,
        value: selectedValue,
      },
    });
  };

  return (
    <fieldset className="space-y-4">
      <legend className="text-sm leading-none font-medium text-foreground">
        {label}
      </legend>
      <RadioGroup
        className="flex flex-wrap gap-2"
        value={value}
        onValueChange={handleValueChange}
      >
        {options.map((option) => (
          <div
            key={`${id}-${option.value}`}
            className="relative flex flex-col items-start gap-4 rounded-md border border-input p-3 shadow-xs outline-none has-data-[state=checked]:border-primary/50"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem
                id={`${id}-${option.value}`}
                value={option.value}
                className="after:absolute after:inset-0"
              />
              <Label htmlFor={`${id}-${option.value}`}>{option.label}</Label>
            </div>
          </div>
        ))}
      </RadioGroup>
    </fieldset>
  );
}
