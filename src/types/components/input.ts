import type { ReactNode } from "react";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  placeholder?: string;
  error?: boolean;
  errorMessage?: string;
  rightIcon?: ReactNode;
}