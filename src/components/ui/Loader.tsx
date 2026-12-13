"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface LoaderProps extends HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "spinner" | "dots" | "bar" | "pulse";
  color?: "accent" | "primary" | "team";
  teamColour?: string;
  label?: string;
}

const sizeStyles = {
  spinner: { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12", xl: "w-16 h-16" },
  dots: { sm: "w-12 h-4", md: "w-20 h-6", lg: "w-28 h-8", xl: "w-36 h-10" },
  bar: { sm: "w-24 h-1", md: "w-40 h-1.5", lg: "w-64 h-2", xl: "w-80 h-2.5" },
  pulse: { sm: "w-8 h-8", md: "w-16 h-16", lg: "w-24 h-24", xl: "w-32 h-32" },
};

export const Loader = forwardRef<HTMLDivElement, LoaderProps>(
  (
    {
      className,
      size = "md",
      variant = "spinner",
      color = "accent",
      teamColour,
      label,
      style,
      ...props
    },
    ref
  ) => {
    const mergedStyle = teamColour
      ? { ...style, "--team-colour": teamColour } as React.CSSProperties
      : style;

    const colorClass = color === "team" ? "text-[var(--team-colour)]" : `text-${color}`;

    const dotSize = size === "sm" ? 4 : size === "md" ? 6 : size === "lg" ? 8 : 10;

    return (
      <div
        ref={ref}
        className={cn("inline-flex flex-col items-center gap-3", className)}
        style={mergedStyle}
        {...props}
      >
        {variant === "spinner" && (
          <svg
            className={cn("animate-spin", sizeStyles.spinner[size], colorClass)}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}

        {variant === "dots" && (
          <div
            className={cn("flex items-center gap-1.5", sizeStyles.dots[size])}
            aria-hidden="true"
          >
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={cn(
                  "rounded-full animate-bounce",
                  color === "team" ? "bg-[var(--team-colour)]" : `bg-${color}`
                )}
                style={{
                  animationDelay: `${i * -0.15}s`,
                  width: dotSize,
                  height: dotSize,
                } as React.CSSProperties}
              />
            ))}
          </div>
        )}

        {variant === "bar" && (
          <div
            className={cn("relative overflow-hidden rounded-full bg-surface-elevated", sizeStyles.bar[size])}
            aria-hidden="true"
          >
            <div
              className={cn(
                "h-full rounded-full animate-pulse",
                color === "team" ? "bg-[var(--team-colour)]" : `bg-${color}`
              )}
              style={{ width: "60%" }}
            />
          </div>
        )}

        {variant === "pulse" && (
          <div
            className={cn("relative", sizeStyles.pulse[size])}
            aria-hidden="true"
          >
            <div
              className={cn(
                "absolute inset-0 rounded-full animate-ping opacity-75",
                color === "team" ? "bg-[var(--team-colour)]" : `bg-${color}`
              )}
            />
            <div
              className={cn(
                "relative rounded-full opacity-50",
                color === "team" ? "bg-[var(--team-colour)]" : `bg-${color}`
              )}
            />
          </div>
        )}

        {label && (
          <span className="text-body-sm text-secondary text-center max-w-xs">
            {label}
          </span>
        )}
      </div>
    );
  }
);

Loader.displayName = "Loader";

export interface PageLoaderProps {
  label?: string;
  size?: "md" | "lg" | "xl";
}

export function PageLoader({ label = "Loading...", size = "lg" }: PageLoaderProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <Loader variant="spinner" size={size} label={label} />
    </div>
  );
}

export interface InlineLoaderProps {
  size?: "sm" | "md";
  label?: string;
}

export function InlineLoader({ size = "sm", label }: InlineLoaderProps) {
  return <Loader variant="dots" size={size} label={label} />;
}