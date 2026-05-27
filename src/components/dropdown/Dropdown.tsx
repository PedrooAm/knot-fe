"use client";
 
import { useEffect, useRef, useState } from "react";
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
  const [selected, setSelected] = useState<string | undefined>(selectedValue);
  const containerRef = useRef<HTMLDivElement | null>(null);
 
  useEffect(() => {
    setSelected(selectedValue);
  }, [selectedValue]);
 
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
 
    document.addEventListener("mousedown", handleClickOutside);
 
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
 
  const selectedLabel =
    options.find((option) => option.value === selected)?.label ?? placeholder;
 
  return (
    <div ref={containerRef} className="relative w-full" {...props}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex h-10 w-full items-center justify-between border-2 px-[11px] text-sm font-medium outline-none transition-all duration-200 ease-in-out ${
          isOpen
            ? "rounded-t-[7px] rounded-b-none border-primary bg-white"
            : selected
              ? "rounded-[7px] border-secondary bg-white"
              : "rounded-[7px] border-ui-disabled-text bg-white hover:border-primary"
        } ${selected ? "text-secondary" : "text-ui-disabled-text"}`}
      >
        <span>{selectedLabel}</span>
 
        <Arrow
          color={
            selected
              ? "var(--color-secondary)"
              : "var(--color-ui-disabled-text)"
          }
          className={`transition-transform duration-200 ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>
 
      {isOpen && (
        <div className="absolute left-0 top-full z-50 w-full overflow-hidden rounded-b-[7px] border-x-2 border-b-2 border-primary bg-white shadow-lg">
          {options.map((option, index) => {
            const isSelected = selected === option.value;
            const isLast = index === options.length - 1;
 
            return (
              <button
                key={`${String(option.value)}-${index}`}
                type="button"
                onClick={() => {
                  setSelected(option.value);
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full px-[11px] py-2 text-left text-sm font-medium transition-colors ${
                  isSelected
                    ? "bg-primary text-white"
                    : "bg-white text-gray hover:bg-primary hover:text-white"
                } ${!isLast ? "border-b-2 border-offwhite" : ""}`}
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