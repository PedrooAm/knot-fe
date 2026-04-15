interface InputProps {
  label: string;
  placeholder?: string;
  error?: boolean;
  errorMessage?: string;
  type?: string;
}

export default function Input({
  label,
  placeholder,
  error = false,
  errorMessage,
  type = "text",
}: InputProps) {
  return (
    <div className="w-full">
      <label className="mb-1.5 block text-[11px] text-[#666]">
        {label}
      </label>

      <div className="relative">
        <input
          type={type}
          placeholder={placeholder}
          className={`h-8 w-full rounded-[7px] border-2 box-border px-[11px] text-sm text-[#555] outline-none transition-all duration-200 ease-in-out ${
            error
              ? "border-[#ff4d4f] pr-[34px]"
              : "border-[#d8d8d8] focus:border-[#4a84ff]"
          }`}
        />

        {error && (
          <svg
            className="absolute right-[10px] top-1/2 h-[14px] w-[14px] -translate-y-1/2"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="10" fill="#ff4d4f" />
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
        <div className="mt-1.5 text-[11px] text-[#ff4d4f]">
          {errorMessage}
        </div>
      )}
    </div>
  );
}