import { FC } from "react";
import { ButtonType, ButtonVariants } from "@type/components/button";

const variantStyles: Record<ButtonVariants, string> = {

  primary: "bg-primary text-color-white hover:bg-transparent active:scale-95 border border-primary hover:text-primary cursor-pointer px-8 py-2.5",
  
  secondary: "border border-primary text-primary hover:bg-primary hover:text-white bg-transparent active:scale-95 cursor-pointer px-8 py-2.5",
  
  tertiary: "bg-transparent text-secundary/80 hover:text-secundary active:scale-95 cursor-pointer px-4 py-2",

  accept: "bg-check text-white hover:bg-check-effect active:scale-95 flex items-center justify-center p-2.5 cursor-pointer",
  
  reject: "bg-close text-white hover:bg-close-effect active:scale-95 flex items-center justify-center p-2.5 cursor-pointer",
  
  trash: "bg-transparent hover:text-close-effect active:scale-95 flex items-center justify-center p-2.5 cursor-pointer",
  
  disabledPrimary: "bg-bg-disabled text-ui-disabled-text cursor-not-allowed px-8 py-2.5",

  disabledSecondary: "border border-bg-disabled text-ui-disabled-text bg-transparent cursor-not-allowed px-8 py-2.5",

  disabledTertiary: "bg-transparent text-ui-disabled-text cursor-not-allowed px-4 py-2",

  
};

const Button: FC<ButtonType> = ({ children, variant = ButtonVariants.Primary, disabled, ...props }) => {
  const effectiveVariant = disabled ? ButtonVariants.DisabledPrimary : variant;

  return (
    <button
      {...props}
      disabled={disabled}
      className={`rounded-md font-medium transition-all inline-flex items-center justify-center gap-2 ${variantStyles[effectiveVariant]}`}
    >
      {children}
    </button>
  );
};

export default Button;