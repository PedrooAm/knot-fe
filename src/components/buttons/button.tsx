import React from "react";

const VariantsB = {
  primary: "bg-blue-500 text-white hover:bg-blue-600 active:scale-95",
  secondary: "border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white active:scale-95, bg-transparent ",
  tertiary: " bg-transparent text-[#0F305A] hover:text-[#0F305A]/80 active:scale-95",
};

export default function Button({ children, variant = "primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> 
  & { variant?: keyof typeof VariantsB }) {
  return (
    <button {...props}
      className={`rounded px-4 py-2  transition-colors ${VariantsB[variant]} ${props.className || ""}`}
    >
      {children}
    </button>
  );
}

