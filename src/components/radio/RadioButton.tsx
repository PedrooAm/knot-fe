"use client";

type RadioButtonProps = {
  label: string;
  checked: boolean;
  onChange: () => void;
};

const RadioButton = ({
  label,
  checked,
  onChange,
}: RadioButtonProps) => {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 group">

      <button
        type="button"
        onClick={onChange}
        aria-pressed={checked}
        className={`
          flex h-5 w-5 items-center justify-center
          rounded-full border-2 transition-all active:scale-105
          ${
            checked
              ? "border-primary"
              : "border-zinc-300"
          }
        `}
      >
        {checked && (
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
        )}
      </button>

      <span className="text-sm font-medium text-secondary">
        {label}
      </span>

    </label>
  );
};

export default RadioButton;