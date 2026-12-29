import type { HTMLAttributes } from "react";
import { cn } from "@frontend/lib/utils/cn";

export type BadgeVariant = "neutral" | "primary" | "accent" | "info" | "danger";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-border bg-background text-muted",
  primary: "border-primary/20 bg-primary/10 text-primary",
  accent: "border-accent/40 bg-accent/25 text-foreground",
  info: "border-info/25 bg-info/10 text-info",
  danger: "border-danger/25 bg-danger/10 text-danger",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium leading-tight",
        BADGE_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
