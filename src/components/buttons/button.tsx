import { FC } from "react";
import { ButtonType, ButtonVariants, ButtonSizes } from "@/src/types/components/button";

const variantStyles: Record<ButtonVariants, string> = {
  primary: "bg-[#4D8EF7] text-white hover:bg-transparent active:scale-95 border border-[#4D8EF7] hover:text-[#4D8EF7]",
  secondary: "border border-[#4D8EF7] text-[#4D8EF7] hover:bg-[#4D8EF7] hover:text-white bg-transparent active:scale-95",
  tertiary: "bg-transparent text-[#0F305A]/80 hover:text-[#0F305A] active:scale-95",
  accept: "bg-green-500 text-white hover:bg-green-600 active:scale-95 flex items-center justify-center gap-2",
  reject: "bg-red-500 text-white hover:bg-red-600 active:scale-95 flex items-center justify-center gap-2",
  trash: "bg-transparent hover:text-red-600 active:scale-95 flex items-center justify-center gap-2",
  disabled: "bg-gray-300 text-gray-500 cursor-not-allowed",
};

const sizeStyles: Record<ButtonSizes, string> = {
  small: "px-3 py-1 text-sm",
  medium: "px-4 py-2 text-base",
  large: "px-6 py-3 text-lg",
};

const Button: FC<ButtonType> = ({ children, variant = ButtonVariants.Primary, size = ButtonSizes.Medium, disabled, ...props }) => {
  const effectiveVariant = disabled ? ButtonVariants.Disabled : variant;

  return (
    <button
      {...props}
      disabled={disabled}
      className={`rounded transition-colors ${variantStyles[effectiveVariant]} ${sizeStyles[size]}`}
    >
      {children}
    </button>
  );
};

export default Button;
