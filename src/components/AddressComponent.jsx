import { useId } from "react";

import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export default function AddressComponent({
  label,
  name,
  value,
  onChange,
  placeholder,
}) {
  const id = useId();
  return (
    <div className="*:not-first:mt-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="field-sizing-content max-h-29.5 min-h-0 resize-none py-1.75"
      />
    </div>
  );
}
