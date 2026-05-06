export type DropdownOption ={
  label: string;
  value: string;
}

export type DropdownProps = {
  placeholder?: string;
  options: DropdownOption[];
  selectedValue: string | null; 
  onChange: (value: string) => void;
}