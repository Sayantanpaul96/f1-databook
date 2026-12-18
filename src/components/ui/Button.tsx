"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode, type ElementType, useMemo, Children, cloneElement, isValidElement } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "team";
  size?: "sm" | "md" | "lg" | "xl";
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  teamColour?: string;
  asChild?: boolean;
}

const variantStyles = {
  primary: "bg-accent text-inverse hover:bg-accent-hover active:bg-red-muted transition-colors duration-fast",
  secondary: "bg-surface-elevated text-primary hover:bg-graphite/80 active:bg-graphite border border-default transition-colors duration-fast",
  outline: "border-2 border-accent text-accent hover:bg-accent-subtle active:bg-red-subtle transition-colors duration-fast",
  ghost: "text-secondary hover:text-primary hover:bg-surface-elevated active:bg-graphite transition-colors duration-fast",
  team: "bg-[var(--team-colour)] text-inverse hover:opacity-90 active:opacity-70 transition-opacity duration-fast",
};

const sizeStyles = {
  sm: "px-4 py-2 text-label gap-2",
  md: "px-6 py-3 text-body gap-2.5",
  lg: "px-8 py-4 text-body-lg gap-3",
  xl: "px-10 py-5 text-heading-md gap-3",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      teamColour,
      disabled,
      children,
      style,
      asChild = false,
      ...props
    },
    ref
  ) => {
    const mergedStyle = teamColour
      ? { ...style, "--team-colour": teamColour } as React.CSSProperties
      : style;

    const baseClassName = cn(
      "inline-flex items-center justify-center font-medium rounded-md",
      "focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2",
      "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
      "whitespace-nowrap",
      "active:scale-[0.97] transition-transform duration-fast ease-out",
      variantStyles[variant],
      sizeStyles[size],
      fullWidth && "w-full",
      className
    );

    const buttonProps = useMemo(() => ({
      ref,
      className: baseClassName,
      style: mergedStyle,
      disabled: disabled || isLoading,
      "aria-busy": isLoading,
      ...props,
    }), [ref, baseClassName, mergedStyle, disabled, isLoading, props]);

    if (asChild) {
      const child = Children.only(children) as React.ReactElement<any>;
      return cloneElement(child, {
        ...child.props,
        ...buttonProps,
        className: cn(child.props.className, baseClassName),
        style: { ...child.props.style, ...mergedStyle },
      } as any);
    }

    return (
      <button {...buttonProps}>
        {isLoading ? (
          <>
            <svg
              className="animate-spin h-4 w-4"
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
            <span>Loading...</span>
          </>
        ) : (
          <>
            {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
            {children}
            {rightIcon && <span aria-hidden="true">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";