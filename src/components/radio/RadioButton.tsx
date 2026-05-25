"use client";

import { RadioButtonProps } from "@/src/types/components/radio";

const RadioButton = ({
  label,
  checked,
  onChange,
}: RadioButtonProps) => {
  return (
    <label className="group inline-flex cursor-pointer items-center gap-5 py-1">
      <button
        type="button"
        onClick={onChange}
        role="radio"
        aria-checked={checked}
        className={`flex h-6 w-6 items-center justify-center rounded-full border bg-white transition-all active:scale-105 ${
          checked
            ? "border-zinc-200 shadow-md"
            : "border-zinc-300 shadow-sm"
        }`}
      >
        {checked && <span className="h-3 w-3 rounded-full bg-blue-500" />}
      </button>

      <span className="select-none text-xl font-normal tracking-wide text-zinc-600">
        {label}
      </span>
    </label>
  );
};

export default RadioButton;