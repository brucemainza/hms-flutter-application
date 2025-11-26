"use client";

import { useId } from "react";
import { OTPInput } from "input-otp";
import { Slash } from "lucide-react";

import { cn } from "../lib/utils";
import { Label } from "./ui/label";

export default function NrcNumberComponent({ label, name, value, onChange }) {
  const id = useId();

  // The `input-otp` library's onChange gives the full string directly.
  // We adapt it to the standard event format for our generic form handler.
  const handleOtpChange = (otpValue) => {
    onChange({
      target: {
        name: name,
        value: otpValue,
      },
    });
  };

  return (
    <div className="*:not-first:mt-2">
      <Label htmlFor={id}>{label}</Label>
      <OTPInput
        id={id}
        maxLength={10}
        value={value}
        onChange={handleOtpChange}
        containerClassName="flex items-center gap-3 has-disabled:opacity-50"
        render={({ slots }) => (
          <>
            <div className="flex">
              {slots.slice(0, 6).map((slot, idx) => (
                <Slot key={idx} {...slot} />
              ))}
            </div>

            <div className="text-muted-foreground/80">
              <Slash size={16} aria-hidden="true" />
            </div>

            <div className="flex">
              {slots.slice(6, 8).map((slot, idx) => (
                <Slot key={idx} {...slot} />
              ))}
            </div>

            <div className="text-muted-foreground/80">
              <Slash size={16} aria-hidden="true" />
            </div>

            <div className="flex">
              {slots.slice(8).map((slot, idx) => (
                <Slot key={idx} {...slot} />
              ))}
            </div>
          </>
        )}
      />
    </div>
  );
}

function Slot(props) {
  return (
    <div
      className={cn(
        "relative -ms-px flex w-6 h-8 items-center justify-center border secondary-foreground bg-background font-medium text-foreground shadow-xs transition-[color,box-shadow] first:ms-0 first:rounded-s-sm last:rounded-e-sm",
        { "z-10 border-ring ring-[3px] ring-ring/50": props.isActive }
      )}
    >
      {props.char !== null && <div>{props.char}</div>}
    </div>
  );
}
