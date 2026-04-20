import { ButtonHTMLAttributes, ReactNode } from "react";

export enum ButtonVariants {
  Primary = "primary",
  Secondary = "secondary",
  Tertiary = "tertiary",
  Accept = "accept",
  Reject = "reject",
  Trash = "trash",
  DisabledPrimary = "disabledPrimary",
  DisabledSecondary ="disabledSecondary",
  DisabledTertiary = "disabledTertiary",
}

export type ButtonType = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariants;
  children: ReactNode;
};
