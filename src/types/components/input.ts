export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  placeholder?: string;
  error?: boolean;
  errorMessage?: string;
}