import { FC } from "react";
import { type ButtonType, ButtonVariants } from "@type/components/button";

const variantStyles: Record<ButtonVariants, string> = {
  primary: `
    bg-primary text-white border border-primary 
    enabled:hover:bg-transparent enabled:hover:text-primary 
    enabled:active:scale-95 px-8 py-2.5
    disabled:bg-bg-disabled disabled:text-ui-disabled-text disabled:border-bg-disabled disabled:cursor-not-allowed
  `,
  secondary: `
    border border-primary text-primary bg-transparent 
    enabled:hover:bg-primary enabled:hover:text-white 
    enabled:active:scale-95 px-8 py-2.5
    disabled:border-bg-disabled disabled:text-ui-disabled-text disabled:cursor-not-allowed
  `,
  tertiary: `
    bg-transparent text-secondary/80
    enabled:hover:text-secondary 
    enabled:active:scale-95 
    px-4 py-2 
    disabled:text-ui-disabled-text disabled:cursor-not-allowed
  `,
  accept: "bg-check text-white enabled:hover:bg-check-effect enabled:active:scale-95 p-2.5 ",
  reject: "bg-close text-white enabled:hover:bg-close-effect enabled:active:scale-95 p-2.5 ",
  trash: "bg-transparent enabled:hover:text-close-effect enabled:active:scale-95 p-2.5 ",
};

const Button: FC<ButtonType> = ({ children, variant = ButtonVariants.Primary, disabled, ...props }) => {
  return (
    <button
      {...props}
      disabled={disabled}
      className={`
        rounded-md font-medium transition-all inline-flex items-center justify-center gap-2
        ${variantStyles[variant]}
        ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      {variant === "accept" && <Check className="inline-block mr-2" size={16} />}
      {variant === "reject" && <X className="inline-block mr-2" size={16} />}
      {variant === "Trash" && <Trash2 className="inline-block mr-2" size={16} />}
      {children}
    </button>
  );
};

export default Button;