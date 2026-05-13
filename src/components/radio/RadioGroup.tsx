"use client";
import { createContext, useContext, useState, ReactNode } from "react";

export const RadioContext = createContext<{
  selected: string | null;
  setSelected: (val: string) => void;
} | null>(null);

export const RadioGroup = ({ children }: { children: ReactNode }) => {
  const [selected, setSelected] = useState<string | null>("Radio Selection 1");
  
  return (
    <RadioContext.Provider value={{ selected, setSelected }}>
      <div className="flex flex-col gap-3">{children}</div>
    </RadioContext.Provider>
  );
};