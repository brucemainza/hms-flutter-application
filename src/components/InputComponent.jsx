import { useId } from "react";

import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function InputComponent() {
  const id = useId();
  return (
    <>
      <div className="[--ring:var(--color-indigo-300)] *:not-first:mt-2 in-[.dark]:[--ring:var(--color-indigo-900)]">
        <Label htmlFor={id}>Full Name</Label>
        <Input className="w-full" id={id} placeholder="Jane Doe" type="text" />
      </div>
    </>
  );
}
