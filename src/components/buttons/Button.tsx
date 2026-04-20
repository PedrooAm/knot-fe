import { FC } from "react";
import { ButtonType, ButtonVariants, ButtonSizes } from "@/src/types/components/button";

const variantStyles: Record<ButtonVariants, string> = {
  primary: "bg-primary text-text1 hover:bg-transparent active:scale-95 border border-primary hover:text-primary hover: cursor-pointer disabled",
  secondary: "border border-primary text-primary hover:bg-primary hover:text-white bg-transparent active:scale-95 hover: cursor-pointer disabled",
  tertiary: "bg-transparent text-text2/80 hover:text-text2 active:scale-95 hover: cursor-pointer disabled",
  accept: "bg-check text-white hover:bg-check-hover active:scale-95 flex items-center justify-center gap-2 hover: cursor-pointer disabled",
  reject: "bg-close text-white hover:bg-close-hover active:scale-95 flex items-center justify-center gap-2 hover: cursor-pointer disabled",
  trash: "bg-transparent hover:text-close active:scale-95 flex items-center justify-center gap-2 hover: cursor-pointer disabled",
  disabled: "bg-bg-disabled text-ui-disabled-text cursor-not-allowed",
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