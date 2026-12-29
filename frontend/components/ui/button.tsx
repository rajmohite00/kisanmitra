import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@frontend/lib/utils/cn";

export type ButtonVariant = "primary" | "secondary" | "accent" | "ghost" | "danger";
export type ButtonSize = "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-button text-white hover:bg-primary border border-transparent shadow-[0_1px_2px_rgba(20,83,45,0.12)]",
  secondary:
    "bg-surface text-heading border border-border hover:bg-card-cream",
  accent:
    "bg-accent text-heading border border-transparent hover:brightness-95 shadow-[0_1px_2px_rgba(20,83,45,0.08)]",
  ghost:
    "bg-transparent text-heading border border-transparent hover:bg-card-cream",
  danger:
    "bg-danger text-white border border-transparent hover:brightness-95",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-4 py-2.5 text-[15px]",
  lg: "min-h-[48px] px-6 py-3 text-base",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  ),
);

Button.displayName = "Button";
