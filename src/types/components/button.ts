import { ButtonHTMLAttributes, ReactNode } from "react";

export enum ButtonVariants {
<<<<<<< HEAD
  Primary = "primary",
  Secondary = "secondary",
  Tertiary = "tertiary",
  Accept = "accept",
  Reject = "reject",
  Trash = "trash",

=======
  primary = "primary",
  secondary = "secondary",
  tertiary = "tertiary",
  accept = "accept",
  reject = "reject",
  trash = "trash",
>>>>>>> 74b2634 (buttons fixed)
}

export type ButtonType = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariants;
  children: ReactNode;
};
