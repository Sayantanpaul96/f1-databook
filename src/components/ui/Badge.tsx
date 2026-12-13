"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "team" | "success" | "warning" | "muted";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
  teamColour?: string;
}

const variantStyles = {
  default: "bg-surface-elevated text-primary border border-default",
  accent: "bg-accent-subtle text-accent border border-accent/30",
  team: "bg-[var(--team-colour)] text-inverse",
  success: "bg-green-900/30 text-green-400 border border-green-900/50",
  warning: "bg-yellow-900/30 text-yellow-400 border border-yellow-900/50",
  muted: "bg-surface text-secondary border border-default/50",
};

const sizeStyles = {
  sm: "px-2 py-0.5 text-micro gap-1",
  md: "px-3 py-1 text-label gap-1.5",
  lg: "px-4 py-1.5 text-body-sm gap-2",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = "default",
      size = "md",
      dot = false,
      teamColour,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const mergedStyle = teamColour
      ? { ...style, "--team-colour": teamColour } as React.CSSProperties
      : style;

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center font-medium rounded-full",
          "whitespace-nowrap",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        style={mergedStyle}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              "rounded-full flex-shrink-0",
              variant === "team" && "bg-inverse/30",
              variant === "accent" && "bg-accent",
              variant === "default" && "bg-muted-grey",
              variant === "success" && "bg-green-400",
              variant === "warning" && "bg-yellow-400",
              variant === "muted" && "bg-border",
              size === "sm" && "w-1.5 h-1.5",
              size === "md" && "w-2 h-2",
              size === "lg" && "w-2.5 h-2.5"
            )}
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";