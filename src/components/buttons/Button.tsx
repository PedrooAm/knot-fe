import { FC } from "react";
import { ButtonType, ButtonVariants } from "@type/components/button";

const variantStyles: Record<ButtonVariants, string> = {
  primary: `
    bg-primary text-color-white border border-primary 
    hover:bg-transparent hover:text-primary 
    active:scale-95 px-8 py-2.5
    disabled:bg-bg-disabled disabled:text-ui-disabled-text disabled:border-bg-disabled disabled:cursor-not-allowed disabled:active:scale-100
  `,
  secondary: `
    border border-primary text-primary bg-transparent 
    enabled:hover:bg-primary hover:text-white 
    active:scale-95 px-8 py-2.5
    disabled:border-bg-disabled disabled:text-ui-disabled-text disabled:cursor-not-allowed disabled:active:scale-100
  `,
  tertiary: `
    bg-transparent text-secondary/80 
    hover:text-secondary 
    active:scale-95 px-4 py-2
    disabled:text-ui-disabled-text disabled:cursor-not-allowed disabled:active:scale-100
  `,
  accept: "bg-check text-white hover:bg-check-effect active:scale-95 p-2.5",
  reject: "bg-close text-white hover:bg-close-effect active:scale-95 p-2.5",
  trash: "bg-transparent hover:text-close-effect active:scale-95 p-2.5",
};

const Button: FC<ButtonType> = ({children, variant = ButtonVariants.Primary, disabled,  ...props }) => {
  return (
    <button
      {...props}
      disabled={disabled}
      className={`
        rounded-md font-medium transition-all inline-flex items-center justify-center gap-2 cursor-pointer
        ${variantStyles[variant]}
      `}
    >
      {children}
    </button>
  );
};

export default Button;