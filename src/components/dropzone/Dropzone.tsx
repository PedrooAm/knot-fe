"use client";

import { useState, useRef, ChangeEvent } from "react";
import Image from "@icons/Image"; 

export default function Dropzone({ 
  label = "Drop image or browse", 
  className = "", 
  ...props 
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrorMessage("Please upload an image file.");
        return;
      }
      setErrorMessage(null);
      setUploadedFile(file);
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-[899px] h-[380px] mx-auto p-4">
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center gap-2 
          ${isDragging ? 'border-2 border-dotted rounded-md transition-all cursor-pointer border-primary bg-primary/10' :
             !uploadedFile ? 'border-2 border-dotted rounded-md transition-all cursor-pointer border-grey bg-offwhite/90' : 'cursor-pointer'}
          ${className}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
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
          onChange={(e: ChangeEvent<HTMLInputElement>) => handleFiles(e.target.files)}
        />

        {uploadedFile ? (
          <div className="relative w-full h-full overflow-hidden rounded-md">
            <img
              src={URL.createObjectURL(uploadedFile)}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <>
            <div className="text-gray-400 mb-1">
              <Image />
            </div>
            <div className="text-center">
              <span className="text-gray text-lg font-normal">
                {label}
              </span>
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