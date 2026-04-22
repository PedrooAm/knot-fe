import type { HTMLInputTypeAttribute } from "react";
export interface InputProps {
  label: string;
  placeholder?: string;
  error?: boolean;
  errorMessage?: string;
  type?: HTMLInputTypeAttribute;
}