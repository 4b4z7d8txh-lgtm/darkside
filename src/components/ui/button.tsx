import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border py-2 text-center font-semibold transition-[background-color,border-color,transform] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0 [&_svg]:size-5 [&_svg]:shrink-0";

const VARIANTS = {
  primary:
    "border-brand bg-brand px-5 text-brand-ink hover:border-brand-strong hover:bg-brand-strong",
  secondary: "border-control bg-surface px-5 text-ink hover:border-ink hover:bg-sunken",
  danger: "border-danger bg-danger px-5 text-danger-ink hover:opacity-90",
  quiet:
    "border-transparent bg-transparent px-3 text-brand underline decoration-1 underline-offset-4 hover:bg-brand-soft",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

export function buttonClass(variant: ButtonVariant = "primary", className?: string): string {
  return cn(BASE, VARIANTS[variant], className);
}

export function Button({
  variant = "primary",
  type = "button",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function LinkButton({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
