import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@frontend/lib/utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ id, label, error, helperText, className, ...props }, ref) => {
    const describedBy = [
      error && id ? `${id}-error` : null,
      helperText && id ? `${id}-help` : null,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label ? (
          <label
            htmlFor={id}
            className="text-sm font-medium text-foreground sm:text-base"
          >
            {label}
          </label>
        ) : null}
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(
            "min-h-[46px] w-full rounded-xl border bg-surface px-4 py-2.5 text-base text-foreground placeholder:text-muted/80 transition-colors",
            error
              ? "border-danger focus-visible:outline-danger"
              : "border-border focus-visible:border-primary",
            className,
          )}
          {...props}
        />
        {error ? (
          <p
            id={id ? `${id}-error` : undefined}
            role="alert"
            className="text-sm font-medium text-danger"
          >
            {error}
          </p>
        ) : helperText ? (
          <p
            id={id ? `${id}-help` : undefined}
            className="text-sm text-muted"
          >
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
