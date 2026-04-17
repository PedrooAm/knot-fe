import { ButtonHTMLAttributes, ReactNode } from "react";

export enum ButtonVariants {
  Primary = "primary",
  Secondary = "secondary",
  Tertiary = "tertiary",
  Accept = "accept",
  Reject = "reject",
  Trash = "trash",
  Disabled = "disabled",
}

export enum ButtonSizes {
  Small = "small",
  Medium = "medium",
  Large = "large",
}

export type ButtonType = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariants;
  size?: ButtonSizes;
  children: ReactNode;
};
