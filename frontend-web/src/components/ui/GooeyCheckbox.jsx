import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cn } from "../../lib/utils";

const GooeyCheckbox = React.forwardRef(({ className, ...props }, ref) => {
  const [isChecked, setIsChecked] = React.useState(props.checked === true);
  const checkboxId = React.useId();

  React.useEffect(() => {
    setIsChecked(!!props.checked);
  }, [props.checked]);

  const onCheckedChange = (checked) => {
    setIsChecked(checked);
    if (props.onCheckedChange) {
      props.onCheckedChange(checked);
    }
  };

  const checkmarkPath = "M2 8.36364L6.23077 12L13 2";
  const labelAnimationClass = isChecked ? "animate-splash-12" : "";
  const checkmarkDashClass = isChecked
    ? "stroke-dashoffset-0"
    : "stroke-dashoffset-19";

  return (
    // Outer container size-4 (16px) - shadcn standard
    <div className="relative inline-flex items-center size-4">
      {/* 1. Radix Input (Invisible Click Target) - Z-50 */}
      <CheckboxPrimitive.Root
        ref={ref}
        id={checkboxId}
        data-slot="gooey-checkbox-root"
        {...props}
        checked={isChecked}
        onCheckedChange={onCheckedChange}
        className={cn(
          "peer absolute inset-0 size-4 z-50 cursor-pointer opacity-0",
          className
        )}
      />

      {/* 2. Visual Checkbox Base (The border, background, and shape) - Z-10 */}
      <div
        className={cn(
          // This is the background layer (z-10)
          "absolute inset-0 size-4 z-10 rounded-[4px] border border-input bg-background",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
        )}
      />

      {/* 3. The Animating Label (The "Gooey" Splash) 
          🔥 CRITICAL CHANGE: Must be z-20 to cover the z-10 base box.
      */}
      <label
        htmlFor={checkboxId}
        className={cn(
          // Z-INDEX CHANGE APPLIED HERE
          "absolute inset-0 size-4 **z-20** rounded-[4px] pointer-events-none bg-transparent",
          "will-change-transform",
          "filter-goo-12",
          isChecked ? "bg-primary" : "bg-transparent",
          labelAnimationClass
        )}
      />

      {/* 4. The Checkmark SVG (Animated Check) - Z-30 (Highest visual layer) */}
      <svg
        width="15"
        height="14"
        viewBox="0 0 15 14"
        fill="none"
        className="absolute top-[1px] left-[0px] z-30 pointer-events-none w-4 h-4"
      >
        <path
          d={checkmarkPath}
          className={cn(
            "stroke-white stroke-[3px] stroke-linecap-round stroke-linejoin-round",
            checkmarkDashClass
          )}
        />
      </svg>
    </div>
  );
});

GooeyCheckbox.displayName = CheckboxPrimitive.Root.displayName;

export { GooeyCheckbox };
