import React from "react";

export default function Button({ children, variant = "secondary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> 
  & { variant?: "primary" | "secondary" }) {
  return (
    <button {...props}
      className={`rounded px-4 py-2  transition-colors ${props.className} ${
        variant === "primary" ? "bg-blue-500 text-white hover:bg-blue-600 active:scale-95" : "bg-gray-300 text-gray-700 hover:bg-gray-400" 
      }`}
    >
      {children}
    </button>
  );
}