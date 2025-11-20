import { useId } from "react";

import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export default function AddressComponent() {
  const id = useId();
  return (
    <div className="*:not-first:mt-2">
      <Label htmlFor={id}>Residential Address</Label>
      <Textarea
        id={id}
        placeholder="House 12, Nkwazi Close, Sunset Park Estate, Lusaka, Zambia"
        className="field-sizing-content max-h-29.5 min-h-0 resize-none py-1.75"
      />
    </div>
  );
}
