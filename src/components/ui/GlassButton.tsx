"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button content */
  children: ReactNode;
  /** Additional className */
  className?: string;
  /** Visual variant */
  variant?: "primary" | "secondary" | "ghost" | "team" | "outline";
  /** Size variant */
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  /** Team accent for dynamic theming */
  team?: string;
  /** Custom team accent color */
  teamAccent?: string;
  /** Custom team glow color */
  teamGlow?: string;
  /** Whether to show specular highlight on hover */
  specular?: boolean;
  /** Whether button is loading */
  loading?: boolean;
  /** Loading spinner content */
  loadingContent?: ReactNode;
  /** Left icon */
  leftIcon?: ReactNode;
  /** Right icon */
  rightIcon?: ReactNode;
  /** Full width */
  fullWidth?: boolean;
}

const sizeStyles = {
  sm: "px-4 py-2 text-micro gap-1.5",
  md: "px-5 py-2.5 text-label gap-2",
  lg: "px-6 py-3 text-label gap-2",
  xl: "px-8 py-4 text-sm gap-2.5",
  "2xl": "px-10 py-5 text-base gap-3",
};

const variantStyles = {
  primary: "glass-btn-primary",
  secondary: "glass-btn-secondary",
  ghost: "glass-btn-ghost",
  outline: "glass-btn text-primary border-hairline hover:bg-white/5 hover:border-hairline-strong",
  team: "glass-btn bg-[var(--team-accent)]/20 text-[var(--team-accent)] border-[var(--team-accent)]/30 hover:bg-[var(--team-accent)]/30 hover:border-[var(--team-accent)]/50 hover:shadow-[var(--team-glow)]",
};

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      team,
      teamAccent,
      teamGlow,
      specular = true,
      loading = false,
      loadingContent,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const style = {
      ...(teamAccent ? { "--team-accent": teamAccent } : {}),
      ...(teamGlow ? { "--team-glow": teamGlow } : {}),
      ...(team ? { "--team-accent": `var(--color-${team})`, "--team-glow": `var(--color-${team}-glow)` } : {}),
    } as React.CSSProperties;

    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        className={cn(
          "glass-btn",
          "inline-flex items-center justify-center font-medium uppercase tracking-wide",
          "transition-all duration-fast ease-out",
          "focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none",
          "active:scale-[0.98] active:transition-none",
          sizeStyles[size],
          variantStyles[variant],
          specular && "specular",
          fullWidth && "w-full",
          className
        )}
        style={style}
        disabled={isDisabled}
        aria-busy={loading}
        aria-disabled={isDisabled}
        {...props}
      >
        {loading ? (
          loadingContent || (
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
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
          )
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";

/** GlassLink - anchor version of GlassButton */
export interface GlassLinkProps {
  /** Link content */
  children: ReactNode;
  /** Additional className */
  className?: string;
  /** Visual variant */
  variant?: "primary" | "secondary" | "ghost" | "team" | "outline";
  /** Size variant */
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  /** Team accent for dynamic theming */
  team?: string;
  /** Custom team accent color */
  teamAccent?: string;
  /** Custom team glow color */
  teamGlow?: string;
  /** Whether to show specular highlight on hover */
  specular?: boolean;
  /** Left icon */
  leftIcon?: ReactNode;
  /** Right icon */
  rightIcon?: ReactNode;
  /** Full width */
  fullWidth?: boolean;
  /** href for the link */
  href: string;
  /** Target attribute */
  target?: "_blank" | "_self" | "_parent" | "_top";
  /** Rel attribute */
  rel?: string;
}

export const GlassLink = forwardRef<HTMLAnchorElement, GlassLinkProps>(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      team,
      teamAccent,
      teamGlow,
      specular = true,
      leftIcon,
      rightIcon,
      fullWidth = false,
      href,
      target,
      rel,
    },
    ref
  ) => {
    const style = {
      ...(teamAccent ? { "--team-accent": teamAccent } : {}),
      ...(teamGlow ? { "--team-glow": teamGlow } : {}),
      ...(team ? { "--team-accent": `var(--color-${team})`, "--team-glow": `var(--color-${team}-glow)` } : {}),
    } as React.CSSProperties;

    return (
      <a
        ref={ref}
        href={href}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
        className={cn(
          "glass-btn",
          "inline-flex items-center justify-center font-medium uppercase tracking-wide",
          "transition-all duration-fast ease-out",
          "focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2",
          "active:scale-[0.98] active:transition-none",
          sizeStyles[size],
          variantStyles[variant],
          specular && "specular",
          fullWidth && "w-full",
          className
        )}
        style={style}
      >
        {leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
      </a>
    );
  }
);

GlassLink.displayName = "GlassLink";

/** GlassButtonGroup for grouped actions */
export interface GlassButtonGroupProps {
  children: ReactNode;
  className?: string;
  /** Orientation */
  orientation?: "horizontal" | "vertical";
  /** Gap between buttons */
  gap?: "sm" | "md" | "lg";
}

export function GlassButtonGroup({
  children,
  className,
  orientation = "horizontal",
  gap = "md",
}: GlassButtonGroupProps) {
  const gapStyles = {
    sm: "gap-2",
    md: "gap-3",
    lg: "gap-4",
  };

  const orientationStyles = {
    horizontal: "flex flex-wrap items-center",
    vertical: "flex flex-col items-stretch",
  };

  return (
    <div
      className={cn(
        "inline-flex",
        orientationStyles[orientation],
        gapStyles[gap],
        className
      )}
      role="group"
      aria-label="Button group"
    >
      {children}
    </div>
  );
}