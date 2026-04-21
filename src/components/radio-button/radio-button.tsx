import type { RadioButtonProps } from "../type/componets/radio-types";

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
      className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#BDBDBD] active:scale-105"
      >
        {checked && (
          <span className="h-2.5 w-2.5 rounded-full bg-[#4D8EF7]" />
        )}
      </button>

      {label && <span className="text-sm text-[#333333]">{label}</span>}
    </label>
  );
};

export default RadioButton;