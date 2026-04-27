import type { InputProps } from "@type/components/input";
import ErrorIcon from "@components/input/ErrorIcon";

const Input = ({
  label,
  placeholder,
  error = false,
  errorMessage = "Invalid field",
}: InputProps) => {
  return (
    <div className="w-full">
      <label className="mb-1.5 block text-[11px] text-[#666666]">
        {label}
      </label>

      <div className="relative">
        <input
          type="text"
          placeholder={placeholder}
          aria-invalid={error}
          className={`h-8 w-full box-border rounded-[7px] border-2 px-[11px] text-sm text-[#555] outline-none transition-all duration-200 ease-in-out ${
            error
              ? "border-[#FF383C] pr-[34px]"
              : "border-[#CCCCCC] focus:border-[#4D8EF7]"
          }`}
        />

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