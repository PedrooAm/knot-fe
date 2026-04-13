import { ButtonHTMLAttributes, ReactNode } from "react";

export enum ButtonVariants {
  primary = "primary",
  secondary = "secondary",
  tertiary = "tertiary",
  accept = "accept",
  reject = "reject",
  trash = "trash",
}

export type ButtonType = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariants;
  children: ReactNode;
};
