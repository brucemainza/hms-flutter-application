"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

export function TagInput({
  tags,
  setTags,
  placeholder = "Add a tag",
  maxTags,
  disabled = false,
  className,
}) {
  const [inputValue, setInputValue] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(null);
  const inputRef = React.useRef(null);

  const addTag = (text) => {
    const trimmedText = text.trim();
    if (!trimmedText) return;
    if (maxTags && tags.length >= maxTags) return;
    if (
      tags.some((tag) => tag.text.toLowerCase() === trimmedText.toLowerCase())
    )
      return;

    const newTag = {
      id: crypto.randomUUID(),
      text: trimmedText,
    };
    setTags([...tags, newTag]);
    setInputValue("");
  };

  const removeTag = (id) => {
    setTags(tags.filter((tag) => tag.id !== id));
    setActiveIndex(null);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      if (activeIndex !== null) {
        removeTag(tags[activeIndex].id);
      } else {
        setActiveIndex(tags.length - 1);
      }
    } else if (e.key === "Escape") {
      setActiveIndex(null);
      inputRef.current?.blur();
    } else if (e.key === "ArrowLeft" && !inputValue && tags.length > 0) {
      setActiveIndex((prev) =>
        prev === null ? tags.length - 1 : Math.max(0, prev - 1)
      );
    } else if (e.key === "ArrowRight" && !inputValue && activeIndex !== null) {
      if (activeIndex === tags.length - 1) {
        setActiveIndex(null);
      } else {
        setActiveIndex((prev) => (prev !== null ? prev + 1 : null));
      }
    } else {
      setActiveIndex(null);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    if (value.includes(",")) {
      const parts = value.split(",");
      parts.forEach((part) => addTag(part));
    } else {
      setInputValue(value);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          addTag(inputValue);
          setActiveIndex(null);
        }}
        placeholder={placeholder}
        disabled={disabled}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
      />
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((tag, index) => (
            <span
              key={tag.id}
              className={cn(
                "relative inline-flex h-7 items-center rounded-md border border-input bg-background pe-7 ps-2 text-xs font-medium transition-colors hover:bg-accent",
                activeIndex === index && "ring-2 ring-ring"
              )}
            >
              {tag.text}
              <button
                type="button"
                onClick={() => removeTag(tag.id)}
                disabled={disabled}
                className="absolute -inset-y-px -end-px flex size-7 items-center justify-center rounded-e-md text-muted-foreground/80 transition-[color,box-shadow] hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none"
                aria-label={`Remove ${tag.text}`}
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
