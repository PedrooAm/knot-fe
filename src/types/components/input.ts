import type { HTMLInputTypeAttribute } from 'react';
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
  error?: boolean;
  errorMessage?: string;
}
