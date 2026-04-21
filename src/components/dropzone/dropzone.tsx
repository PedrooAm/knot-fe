"use client";

import { useState, useRef } from "react";
import Image from "@icons/Image";   

interface DropzoneProps {
  onFileDrop: (file: File) => void;
  className?: string;
}

export default function Dropzone({ onFileDrop, className = "" }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (files?.[0]) onFileDrop(files[0]);
  };

  return (
    <div
      className={`w-full h-64 flex flex-col items-center justify-center gap-4 border-2 border-dashed rounded-xl transition-all cursor-pointer 
        ${isDragging ? "border-primary bg-primary/25 scale-[1.01]" : "border-gray-300 bg-white"} 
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
        type="file"
        ref={inputRef}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
        <Image/>
      <p className="text-gray-500">
        Drop image or browse
      </p>
    </div>
  );
}