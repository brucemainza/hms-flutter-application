// InputWithTags.jsx - MODIFIED FOR CONTROLLED INPUT

"use client";

import { useId, useEffect } from "react"; // 🔑 Import useEffect
import { Label } from "./ui/label";
import { TagInput } from "./ui/tag-input";

// ❌ Remove initialTags array

// 🔑 Accept props for control
export default function InputWithTags({ label, name, value, onTagsChange }) {
  const id = useId();

  // 🔑 Use the TagInput component itself to manage the internal state for the tags,
  // but we need a way to pass the *value* down and report changes up.
  // Since TagInput expects the setTags function, we need a wrapper around it.

  // 🔑 The TagInput's setTags function needs to call the parent's onTagsChange
  const setTags = (newTags) => {
    onTagsChange(name, newTags);
  };

  return (
    <div className="*:not-first:mt-2">
      <Label htmlFor={id}>{label}</Label>
      <TagInput
        tags={value} // 🔑 Pass the value prop down as the source of truth
        setTags={setTags} // 🔑 Pass the wrapper function to update parent state
        placeholder="Add a tag"
      />
      <p
        aria-live="polite"
        className="mt-2 text-xs text-muted-foreground"
        role="region"
      >
        Press Enter or comma to add a tag. Use Backspace to remove.
      </p>
    </div>
  );
}
