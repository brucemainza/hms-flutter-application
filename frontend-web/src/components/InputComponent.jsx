import { useId } from "react";

import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function InputComponent({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
}) {
  const id = useId();
  return (
    <div className="[--ring:var(--primary)] *:not-first:mt-2 in-[.dark]:[--ring:var(--primary)]">
      <Label htmlFor={id}>{label}</Label>
      <Input
        className="w-full"
        id={id}
        name={name} // critical for identifying which field changed
        value={value} // controlled component
        onChange={onChange} // sends data back up
        placeholder={placeholder}
        type={type}
      />
    </div>
  );
}
