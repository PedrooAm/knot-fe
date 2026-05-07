import type { RadioButtonProps } from "@type/components/radio";

const RadioButton = ({
  checked = false,
  label,
  onChange,
}: RadioButtonProps) => {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2">
      <button
        type="button"
        onClick={onChange}
        aria-pressed={checked}
     className={`flex h-5 w-5 items-center justify-center rounded-full border-2 active:scale-105 transition-colors ${
          checked ? "border-primary" : "border-bg-disabled"
        }`}
      >
        {checked && (
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
        )}
      </button>

      {label && <span className="text-sm text-foreground">{label}</span>}
    </label>
  );
};

export default RadioButton;