"use client";

import { ReactNode } from "react";

type RadioGroupProps = {
  children: ReactNode;
};

export const RadioGroup = ({ children }: RadioGroupProps) => {
  return (
    <div className="flex flex-col gap-3">
      {children}
    </div>
  );
};