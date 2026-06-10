import ErrorIcon from "@icons/ErrorIcon";
import { InputProps } from "@type/components/input";

const Input = ({
  label,
  placeholder,
  error = false,
  errorMessage = "Invalid field",
  rightIcon,
  ...props
}: InputProps) => {
  const iconPadding = rightIcon ? "pr-[34px]" : "";

  return (
    <div className="w-full">
      {label && (
        <label 
          htmlFor={props.id} 
          className="mb-1 block text-[11px] font-semibold text-secondary"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          placeholder={placeholder}
          {...props}
          aria-invalid={error}
          className={`h-8 w-full box-border rounded-[7px] border-2 px-[11px] text-sm text-[#555] outline-none transition-all duration-200 ease-in-out ${
            error
              ? "border-[#FF383C] pr-[34px]"
              : `border-[#CCCCCC] focus:border-[#4D8EF7] ${iconPadding}`
          }`}
        />

        {rightIcon && (
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
            {rightIcon}
          </div>
        )}

        {error && (
          <div className="absolute right-[10px] top-1/2 -translate-y-1/2">
            <ErrorIcon />
          </div>
        )}
      </div>

      {error && (
        <div className="mt-1.5 text-[11px] text-[#EB5757]">
          {errorMessage}
        </div>
      )}
    </div>
  );
};

export default Input;