import type { InputProps } from "@/src/components/type/componets/types";

const Input = ({
  label,
  placeholder,
  error = false,
  errorMessage = "Invalid field",
  type = "text",
}: InputProps) => {
  return (
    <div className="w-full">
      <label className="mb-1.5 block text-[11px] text-[#666666]">
        {label}
      </label>

      <div className="relative">
        <input
          type={type}
          placeholder={placeholder}
          aria-invalid={error}
          className={`h-8 w-full box-border rounded-[7px] border-2 px-[11px] text-sm text-[#555] outline-none transition-all duration-200 ease-in-out ${
            error
              ? "border-[#FF383C] pr-[34px]"
              : "border-[#CCCCCC] focus:border-[#4D8EF7]"
          }`}
        />

        {error && (
          <svg
            className="absolute right-[10px] top-1/2 h-[14px] w-[14px] -translate-y-1/2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" fill="#FF383C" />
            <path
              d="M12 7v6M12 17h.01"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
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