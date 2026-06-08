export type DropdownOption = {
  label: string;
  value: string;
}

export type DropdownProps = {
  placeholder?: string;
  options: DropdownOption[];
  selectedValue?: string;
  onChange: (value: string) => void;
}