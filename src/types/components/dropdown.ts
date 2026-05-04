export interface DropdownOption {
  label: string;
  value: string;
}

export interface DropdownProps {
  placeholder?: string;
  options: DropdownOption[];
}