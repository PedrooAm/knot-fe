"use client";

import { ToggleProps } from "@type/components/toggle";
import { useState } from "react";

const Toggle = ({ label, ...props }: ToggleProps) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        className="sr-only peer"
        checked={isChecked}
        onChange={() => setIsChecked(!isChecked)}
        {...props}
      />

      <div className="h-6 w-11 rounded-full border-2 border-ui-dark-blue bg-transparent transition-all 
                      peer-checked:border-primary peer-checked:bg-primary">
      </div>

      <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-ui-dark-blue transition-all 
                      peer-checked:translate-x-5 peer-checked:bg-white">
      </div>

      {label && (
        <span className="ml-3 text-sm font-medium text-secondary">
          {label}
        </span>
      )}
    </label>
  );
};

export default Toggle;