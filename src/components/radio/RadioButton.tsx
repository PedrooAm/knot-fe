"use client";
import { createContext, useContext, useState, ReactNode } from "react";

const RadioContext = createContext<{
  selected: string | null;
  setSelected: (val: string) => void;
} | null>(null);

export const RadioGroup = ({ children }: { children: ReactNode }) => {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <RadioContext.Provider value={{ selected, setSelected }}>
      <div className="flex flex-col gap-3">{children}</div>
    </RadioContext.Provider>
  );
};

const RadioButton = ({ label }: { label: string }) => {
  const context = useContext(RadioContext);
  
  if (!context) {
    throw new Error("RadioButton deve ser usado dentro de um RadioGroup");
  }
  const isChecked = context.selected === label;
  return (
    <label className="inline-flex cursor-pointer items-center gap-2">
      <button
        type="button"
        onClick={() => context.setSelected(label)}
        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all active:scale-105 ${
          isChecked ? "border-primary" : "border-bg-disabled"
        }`}
      >
        {isChecked && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </button>
      <span className="text-sm text-foreground">{label}</span>
    </label>
  );
};
export default RadioButton;