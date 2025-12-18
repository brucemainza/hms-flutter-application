"use client";

import React, { useId, useCallback } from "react";
import { CreditCardIcon } from "lucide-react";
import { usePaymentInputs } from "react-payment-inputs";
import images from "react-payment-inputs/images";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Renders validated inputs for credit card details using react-payment-inputs.
 *
 * @param {object} props
 * @param {object} props.formData - The current form state, expecting fields like cardHolderName, cardNumber, expiryDate, cvc.
 * @param {function} props.handleChange - The parent's generic change handler (for standard inputs).
 * @param {boolean} props.required - Whether the fields are required.
 */
export default function CreditCardInputsComponent({
  formData,
  handleChange,
  required,
}) {
  // Use unique ID for labels/inputs
  const id = useId();

  // Initialize react-payment-inputs hook
  const {
    meta,
    getCardNumberProps,
    getExpiryDateProps,
    getCVCProps,
    getCardImageProps,
    wrapperProps, // Used to wrap the inputs for error handling (though we won't use it directly here)
  } = usePaymentInputs();

  // Custom handler for card number, expiry, and CVC to update parent state
  // We combine the props from the library with our own handlers.

  const handleCardInputChange = useCallback(
    (name, libGetProps) => (e) => {
      // Call the library's internal change handler first
      const libProps = libGetProps({ onChange: handleChange });
      if (libProps.onChange) {
        libProps.onChange(e); // Let react-payment-inputs do its magic
      }

      // Fallback: If the library doesn't manage state directly, we rely on the component being an InputComponent replacement.
      // However, since we're using getCardNumberProps, we let the library manage the formatting and validation,
      // and assume the parent component will eventually read the final state upon submission.
      // For simplicity with your current generic handleChange, we'll map the inputs.
      // NOTE: This assumes your parent state is *not* storing the formatted/validated values from the library.

      // Standardizing the input name for your form data
      const mappedName = {
        cardNumber: "cardNumber", // Assuming you'll add these fields to formData
        expiryDate: "expiryDate",
        cvc: "cvc",
      }[name];

      if (mappedName) {
        handleChange({ target: { name: mappedName, value: e.target.value } });
      }
    },
    [handleChange]
  );

  // We are NOT using the wrapperProps here because we want the standard form layout.
  // Instead, we spread the returned input props (which contain the required onChange, value, etc.)

  return (
    <div className="space-y-4">
      {/* 1. Name on Card (Standard Input) */}
      <div className="space-y-1.5">
        <Label htmlFor={`card-name-${id}`} required={required}>
          Name on card
        </Label>
        <Input
          id={`card-name-${id}`}
          name="cardHolderName" // Assuming this is the field name
          value={formData.cardHolderName || ""}
          onChange={handleChange}
          required={required}
          type="text"
        />
      </div>

      {/* 2. Card Number */}
      <div className="space-y-1.5">
        <Label htmlFor={`number-${id}`} required={required}>
          Card Number
        </Label>
        <div className="relative">
          <Input
            id={`number-${id}`}
            // Spread props from the library for formatting/validation
            {...getCardNumberProps({
              onChange: handleChange, // Link to parent handler
              value: formData.cardNumber, // Link to parent state
              name: "cardNumber",
              required: required,
            })}
            className="peer pe-9 [direction:inherit]"
            // We use the library's props, but can add custom classes
          />
          {/* Card Image Icon */}
          <div className="pointer-events-none absolute inset-y-0 end-0 flex items-center justify-center pe-3 text-muted-foreground/80 peer-disabled:opacity-50">
            {meta.cardType ? (
              <svg
                className="overflow-hidden rounded-sm"
                {...getCardImageProps({
                  images: images, // Use the object directly
                })}
                width={20}
              />
            ) : (
              <CreditCardIcon aria-hidden="true" size={16} />
            )}
          </div>
        </div>
      </div>

      {/* 3. Expiry Date and CVC (Side-by-side) */}
      <div className="flex gap-4">
        {/* Expiry Date */}
        <div className="flex-1 space-y-1.5">
          <Label htmlFor={`expiry-${id}`} required={required}>
            Expiry date
          </Label>
          <Input
            id={`expiry-${id}`}
            // Spread props from the library
            {...getExpiryDateProps({
              onChange: handleChange,
              value: formData.expiryDate,
              name: "expiryDate",
              required: required,
            })}
            className="[direction:inherit]"
          />
        </div>

        {/* CVC */}
        <div className="flex-1 space-y-1.5">
          <Label htmlFor={`cvc-${id}`} required={required}>
            CVC
          </Label>
          <Input
            id={`cvc-${id}`}
            // Spread props from the library
            {...getCVCProps({
              onChange: handleChange,
              value: formData.cvc,
              name: "cvc",
              required: required,
            })}
            className="[direction:inherit]"
          />
        </div>
      </div>

      {/* Optional: Display Error Messages (from react-payment-inputs) */}
      {meta.error && (
        <p className="text-sm text-destructive mt-2">{meta.error}</p>
      )}
    </div>
  );
}
