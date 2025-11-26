import { useEffect, useState } from "react"; // Import useEffect and useState
import { AlertCircleIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";
import { useFileUpload } from "../hooks/use-file-upload";
import { Button } from "./ui/button";

// 1. Accept props for Reusability and Data Binding
export default function FileUploadComponent({
  name,
  label = "Upload File", // Default label
  value, // This comes from parent (formData.profilePic)
  onChange,
}) {
  const maxSizeMB = 2;
  const maxSize = maxSizeMB * 1024 * 1024;

  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      removeFile,
      getInputProps,
    },
  ] = useFileUpload({
    accept: "image/svg+xml,image/png,image/jpeg,image/jpg,image/gif",
    maxSize,
    // If your hook supports 'maxFiles', set it to 1
    maxFiles: 1,
  });

  // 2. Sync internal hook state with Parent Form
  // ... inside FileUploadComponent

  // 2. Sync internal hook state with Parent Form
  useEffect(() => {
    // Check if we have files
    if (files.length > 0) {
      const fileToUpload = files[0].file;

      // CRITICAL FIX: Stop the loop.
      // Only call onChange if the parent's value is different from the new file.
      if (value !== fileToUpload) {
        onChange({
          target: {
            name: name,
            value: fileToUpload,
          },
        });
      }
    }
  }, [files, name, onChange, value]); // Added 'value' to dependencies

  // 3. Handle Removal
  const handleRemove = (id) => {
    removeFile(id);
    // Notify parent that the value is now null
    onChange({
      target: {
        name: name,
        value: null,
      },
    });
  };

  // 4. Logic to display preview (Prioritize internal new file, fallback to parent value)
  // This ensures if you click "Back", you still see the image you uploaded.
  const internalFile = files[0];

  // Create a display object.
  // If we have an internal file (just dropped), use it.
  // If not, but we have a value from props (saved in parent), create a temporary preview.
  const displayFile = internalFile
    ? {
        preview: internalFile.preview,
        name: internalFile.file.name,
        id: internalFile.id,
      }
    : value
    ? {
        preview: URL.createObjectURL(value),
        name: value.name,
        id: "saved-file",
      }
    : null;

  return (
    <div className="flex flex-col gap-2">
      {/* Dynamic Label */}
      {label && <p className="text-sm font-medium">{label}</p>}

      <div className="relative">
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          data-dragging={isDragging || undefined}
          className="bg-muted relative flex min-h-52 w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed card-foreground p-4 transition-colors has-[input:focus]:border-ring has-[input:focus]:ring-[3px] has-[input:focus]:ring-ring/50 data-[dragging=true]:bg-accent/50"
        >
          <input {...getInputProps()} className="sr-only" aria-label={label} />

          {displayFile ? (
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <img
                src={displayFile.preview}
                alt={displayFile.name || "Uploaded image"}
                className="mx-auto max-h-full rounded object-contain"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-4 py-3 text-center">
              <div
                className="mb-2 flex size-11 shrink-0 items-center justify-center rounded-full border bg-background"
                aria-hidden="true"
              >
                <ImageIcon className="size-4 opacity-60" />
              </div>
              <p className="mb-1.5 text-sm font-medium">Drop your image here</p>
              <p className="text-xs text-muted-foreground">
                SVG, PNG, JPG or GIF (max. {maxSizeMB}MB)
              </p>
              <Button
                type="button" // Important: prevent form submission
                variant="default"
                className="mt-4"
                onClick={openFileDialog}
              >
                <UploadIcon className="-ms-1 size-4 " aria-hidden="true" />
                Select image
              </Button>
            </div>
          )}
        </div>

        {displayFile && (
          <div className="absolute top-4 right-4">
            <button
              type="button"
              className="z-50 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition-[color,box-shadow] outline-none hover:bg-black/80 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              onClick={() => handleRemove(displayFile.id)}
              aria-label="Remove image"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      {errors.length > 0 && (
        <div
          className="flex items-center gap-1 text-xs text-destructive"
          role="alert"
        >
          <AlertCircleIcon className="size-3 shrink-0" />
          <span>{errors[0]}</span>
        </div>
      )}
    </div>
  );
}
