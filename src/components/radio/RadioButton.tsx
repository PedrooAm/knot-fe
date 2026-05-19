"use client";

import { RadioButtonProps } from "@/src/types/components/radio";

const RadioButton = ({
  label,
  checked,
  onChange,
}: RadioButtonProps) => {
  return (
    <label className="inline-flex cursor-pointer items-center gap-5 group py-1">
      <button
        type="button"
        onClick={onChange}
        aria-pressed={checked}
        className={`
          flex h-6 w-6 items-center justify-center
          rounded-full border transition-all active:scale-105 bg-white
          ${
            checked
              ? "border-zinc-200 shadow-md" 
              : "border-zinc-300 shadow-sm"
          }
        `}
      >
        {checked && (
          <span className="h-3 w-3 rounded-full bg-blue-500" />
        )}
      </button>
      <span className="text-xl font-normal text-zinc-600 tracking-wide select-none">
        {label}
      </span>
    </label>
  );
};

export default RadioButton;