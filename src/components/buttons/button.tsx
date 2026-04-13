import React from "react";
import  {Check, X,Trash2} from "lucide-react";

const VariantsB = {
  primary: "bg-blue-500 text-white hover:bg-blue-600 active:scale-95",
  secondary: "border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white , bg-transparent, active:scale-95 ",
  tertiary: " bg-transparent text-[#0F305A] hover:text-[#0F305A]/80 active:scale-95",

  accept: "bg-green-500 text-white hover:bg-green-600 active:scale-95 flex items-center justify-center gap-2",
  reject: "bg-red-500 text-white hover:bg-red-600 active:scale-95 flex items-center justify-center gap-2",

  Trash: "bg-transparent hover:text-red-600 active:scale-95 flex items-center justify-center gap-2",
};

export default function Button({ children, variant = "primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> 
  & { variant?: keyof typeof VariantsB }) {
  return (
    <button {...props}
      className={`rounded px-4 py-2  transition-colors ${VariantsB[variant]} ${props.className || ""}`}
    >
      {variant === "accept" && <Check className="inline-block mr-2" size={16} />}
      {variant === "reject" && <X className="inline-block mr-2" size={16} />}
      {variant === "Trash" && <Trash2 className="inline-block mr-2" size={16} />}
      {children}
    </button>
  );
}

