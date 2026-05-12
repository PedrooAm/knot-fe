"use client";

import { useState } from "react";
import Arrow from "@icons/Arrow";
import type { DropdownProps } from "@type/components/dropdown";

const Dropdown = ({
  placeholder = "Select here",
  options,
  onChange,       
  selectedValue,
  ...props 
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const [selected, setSelected] = useState<string | undefined>(selectedValue);

  const selectedLabel =
    options.find((option) => option.value === selectedOption)?.label ??
    (isHovered ? "Dropdown focus" : placeholder);

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
      }}
      {...props}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-8 w-full items-center justify-between px-[11px] text-sm outline-none transition-all duration-200 ease-in-out border-2 ${
          isOpen
            ? "rounded-t-[7px] rounded-b-none border-primary"
            : selectedOption
              ? "rounded-[7px] border-secondary"
              : "rounded-[7px] border-ui-disabled-text hover:border-primary"
        } ${selectedOption ? "text-secondary" : "text-ui-disabled-text"}`}
      >
        <span>{selectedLabel}</span>

        <Arrow
          color={
            selectedOption
              ? "var(--color-secondary)"
              : "var(--color-ui-disabled-text)"
          }
          className={`transition-transform duration-200 ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-10 w-full overflow-hidden rounded-b-[7px] border-x-2 border-b-2 border-primary bg-white shadow-lg">
          {options.map((option, index) => {
            const isSelected = selectedOption === option.value;
            const isLast = index === options.length - 1;
            
            return (
              <button
                key={option.value}
                type="button"
                onMouseDown={(e) => e.preventDefault()} 
                onClick={() => {
                  setSelectedOption(option.value);
                  setIsOpen(false);
                }}
                className={`w-full px-[11px] py-2 text-left text-sm transition-colors ${
                  isSelected
                    ? "bg-primary text-white"
                    : "bg-white text-foreground hover:bg-primary hover:text-white"
                } ${
                  !isLast ? "border-b-2 border-ui-disabled-text" : ""
                }`}
              > 
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dropdown;