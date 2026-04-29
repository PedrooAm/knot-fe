import type { HTMLInputTypeAttribute } from 'react';
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  placeholder?: string;
  error?: boolean;
  errorMessage?: string;
}
