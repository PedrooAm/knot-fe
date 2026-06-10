"use client";

import { ChangeEvent, InputHTMLAttributes, useRef, useState } from "react";
import ImageIcon from "@icons/ImageDrop";

interface DropzoneProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
  onFileSelect?: (file: File | null) => void;
}

export default function Dropzone({
  label = "Drop image or browse",
  className = "",
  onFileSelect,
  ...props
}: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0] ?? null;

    if (!file) {
      setUploadedFile(null);
      setErrorMessage(null);
      onFileSelect?.(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please upload an image file.");
      setUploadedFile(null);
      onFileSelect?.(null);
      return;
    }

    setErrorMessage(null);
    setUploadedFile(file);
    onFileSelect?.(file);
  };

  return (
    <div className="mx-auto flex h-[380px] w-full max-w-[899px] flex-col items-center p-4">
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center gap-2 ${
          isDragging
            ? "cursor-pointer rounded-md border-2 border-dotted border-primary bg-primary/10 transition-all"
            : !uploadedFile
              ? "cursor-pointer rounded-md border-2 border-dotted border-grey bg-offwhite/90 transition-all"
              : "cursor-pointer"
        } ${className}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
      >
        <input
          {...props}
          type="file"
          accept="image/*"
          ref={inputRef}
          className="hidden"
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            handleFiles(e.target.files)
          }
        />

        {uploadedFile ? (
          <div className="relative h-full w-full overflow-hidden rounded-md">
            <img
              src={URL.createObjectURL(uploadedFile)}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <>
            <div className="mb-1 text-gray-400">
              <ImageIcon />
            </div>
            <div className="text-center">
              <span className="text-lg font-normal text-gray">{label}</span>
            </div>
          </>
        )}
      </div>

      {errorMessage && (
        <p className="mt-2 text-sm text-red-500">{errorMessage}</p>
      )}
    </div>
  );
}