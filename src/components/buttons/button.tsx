import { FC } from "react";
import { ButtonType, ButtonVariants } from "@/src/types/components/button";

const VariantsB: Record<ButtonVariants, string> = {
  primary: "bg-blue-500 text-white hover:bg-blue-600 active:scale-95",
  secondary: "border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white bg-transparent active:scale-95",
  tertiary: "bg-transparent text-[#0F305A] hover:text-[#0F305A]/80 active:scale-95",

  accept: "bg-green-500 text-white hover:bg-green-600 active:scale-95 flex items-center justify-center gap-2",
  reject: "bg-red-500 text-white hover:bg-red-600 active:scale-95 flex items-center justify-center gap-2",

  trash: "bg-transparent hover:text-red-600 active:scale-95 flex items-center justify-center gap-2",
};

const Button: FC<ButtonType> = ({ children, variant = ButtonVariants.primary, ...props }) => {
  return (
    <button
      {...props}
      className={`rounded px-4 py-2 transition-colors cursor-pointer ${VariantsB[variant]}`}
    >
      {children}
    </button>
  );
};

export default Button;
