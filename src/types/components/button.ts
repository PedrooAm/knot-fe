import { ButtonHTMLAttributes, ReactNode } from "react";

export enum ButtonVariants {
  primary = "primary",
  secondary = "secondary",
  tertiary = "tertiary",
  accept = "accept",
  reject = "reject",
  trash = "trash",
  disabled = "disabled",
}

export enum ButtonSizes {
  small = "small",
  medium = "medium",
  large = "large",
}

export type ButtonType = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariants;
  size?: ButtonSizes;
  children: ReactNode;
};
