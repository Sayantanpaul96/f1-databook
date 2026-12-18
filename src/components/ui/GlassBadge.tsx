"use client";

import React, { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GlassBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Badge content */
  children: ReactNode;
  /** Additional className */
  className?: string;
  /** Visual variant */
  variant?: "default" | "accent" | "team" | "success" | "warning" | "error" | "info" | "outline";
  /** Size variant */
  size?: "sm" | "md" | "lg";
  /** Team accent for dynamic theming */
  team?: string;
  /** Custom team accent color */
  teamAccent?: string;
  /** Custom team glow color */
  teamGlow?: string;
  /** Whether badge is a dot indicator */
  dot?: boolean;
  /** Dot color override */
  dotColor?: string;
  /** Left icon */
  leftIcon?: ReactNode;
  /** Right icon */
  rightIcon?: ReactNode;
  /** Whether badge is removable */
  removable?: boolean;
  /** Remove handler */
  onRemove?: () => void;
  /** Remove button aria-label */
  removeAriaLabel?: string;
}

const sizeStyles = {
  sm: "px-2 py-0.5 text-micro gap-1",
  md: "px-3 py-1 text-label gap-1.5",
  lg: "px-4 py-1.5 text-body-sm gap-2",
};

const variantStyles = {
  default: "glass-badge text-secondary border-hairline",
  accent: "glass-badge-accent",
  team: "glass-badge-team",
  success: "glass-badge bg-success/15 text-success border-success/30",
  warning: "glass-badge bg-warning/15 text-warning border-warning/30",
  error: "glass-badge bg-error/15 text-error border-error/30",
  info: "glass-badge bg-info/15 text-info border-info/30",
  outline: "glass-badge text-primary border-hairline bg-transparent",
};

export const GlassBadge = forwardRef<HTMLSpanElement, GlassBadgeProps>(
  (
    {
      children,
      className,
      variant = "default",
      size = "md",
      team,
      teamAccent,
      teamGlow,
      dot = false,
      dotColor,
      leftIcon,
      rightIcon,
      removable = false,
      onRemove,
      removeAriaLabel = "Remove",
      ...props
    },
    ref
  ) => {
    const style = {
      ...(teamAccent ? { "--team-accent": teamAccent } : {}),
      ...(teamGlow ? { "--team-glow": teamGlow } : {}),
      ...(team ? { "--team-accent": `var(--color-${team})`, "--team-glow": `var(--color-${team}-glow)` } : {}),
      ...(dotColor ? { "--dot-color": dotColor } : {}),
    } as React.CSSProperties;

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center font-medium uppercase tracking-wider",
          "transition-all duration-fast ease-out",
          sizeStyles[size],
          variantStyles[variant],
          removable && "pr-1",
          className
        )}
        style={style}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              "relative flex-shrink-0 rounded-full",
              size === "sm" && "w-1.5 h-1.5",
              size === "md" && "w-2 h-2",
              size === "lg" && "w-2.5 h-2.5"
            )}
            style={{ backgroundColor: dotColor ? "var(--dot-color)" : "currentColor" }}
            aria-hidden="true"
          />
        )}
        {leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>}
        {removable && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className={cn(
              "flex-shrink-0 ml-1 p-0.5 rounded-full",
              "text-current opacity-50 hover:opacity-100 hover:bg-white/10",
              "transition-all duration-fast ease-out",
              size === "sm" && "w-4 h-4",
              size === "md" && "w-5 h-5",
              size === "lg" && "w-6 h-6"
            )}
            aria-label={removeAriaLabel}
            style={{ lineHeight: 0 }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-full h-full"
              aria-hidden="true"
            >
              <line x1={18} y1={6} x2={6} y2={18} />
              <line x1={6} y1={6} x2={18} y2={18} />
            </svg>
          </button>
        )}
      </span>
    );
  }
);

GlassBadge.displayName = "GlassBadge";

/** GlassBadgeGroup for multiple badges */
export interface GlassBadgeGroupProps {
  children: ReactNode;
  className?: string;
  /** Gap between badges */
  gap?: "sm" | "md" | "lg";
  /** Wrap badges */
  wrap?: boolean;
  /** Max badges to show before truncating */
  max?: number;
  /** Render for truncated badges */
  renderTruncated?: (count: number) => ReactNode;
}

export function GlassBadgeGroup({
  children,
  className,
  gap = "sm",
  wrap = true,
  max,
  renderTruncated,
}: GlassBadgeGroupProps) {
  const gapStyles = {
    sm: "gap-1.5",
    md: "gap-2",
    lg: "gap-3",
  };

  const childArray = Array.isArray(children) ? children : [children];
  const validChildren = childArray.filter(Boolean) as React.ReactElement[];

  const displayChildren = max && validChildren.length > max
    ? [
        ...validChildren.slice(0, max),
        renderTruncated
          ? renderTruncated(validChildren.length - max)
          : <GlassBadge variant="outline" size="sm">+{validChildren.length - max}</GlassBadge>,
      ]
    : validChildren;

  return (
    <div
      className={cn(
        "inline-flex items-center",
        wrap && "flex-wrap",
        gapStyles[gap],
        className
      )}
      role="list"
      aria-label="Badge group"
    >
      {displayChildren.map((child, index) =>
        React.isValidElement(child) ? (
          <span key={index} role="listitem">{child}</span>
        ) : (
          <span key={index} role="listitem">{child}</span>
        )
      )}
    </div>
  );
}

/** Position badge for circuit types, session types, etc. */
export interface GlassPositionBadgeProps extends GlassBadgeProps {
  /** Position number */
  position?: number;
  /** Whether this is a podium position (1-3) */
  podium?: boolean;
}

export function GlassPositionBadge({
  position,
  podium = false,
  variant = "accent",
  size = "md",
  children,
  className,
  ...props
}: GlassPositionBadgeProps) {
  const content = position !== undefined ? position : children;

  if (podium && position && position <= 3) {
    const podiumVariants = {
      1: "glass-badge bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
      2: "glass-badge bg-gray-300/20 text-gray-300 border-gray-300/40",
      3: "glass-badge bg-amber-700/20 text-amber-500 border-amber-700/40",
    };

    return (
      <span
        className={cn(
          "inline-flex items-center justify-center font-bold tabular-nums",
          "transition-all duration-fast ease-out",
          sizeStyles[size],
          podiumVariants[position as 1 | 2 | 3],
          className
        )}
        {...props}
      >
        {content}
      </span>
    );
  }

  return <GlassBadge variant={variant} size={size} className={className} {...props}>{content}</GlassBadge>;
}

/** Circuit type badge */
export interface GlassCircuitTypeBadgeProps {
  type: "permanent" | "street" | "road" | "hybrid";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function GlassCircuitTypeBadge({
  type,
  size = "md",
  className,
}: GlassCircuitTypeBadgeProps) {
  const typeConfig = {
    permanent: { label: "Permanent", variant: "default" as const, icon: "🏁" },
    street: { label: "Street Circuit", variant: "accent" as const, icon: "🏙️" },
    road: { label: "Road Course", variant: "info" as const, icon: "🛣️" },
    hybrid: { label: "Hybrid", variant: "warning" as const, icon: "🔄" },
  };

  const config = typeConfig[type];

  return (
    <GlassBadge variant={config.variant} size={size} className={className} leftIcon={<span aria-hidden="true">{config.icon}</span>}>
      {config.label}
    </GlassBadge>
  );
}

/** Session type badge */
export interface GlassSessionTypeBadgeProps {
  type: "practice" | "qualifying" | "sprint" | "race" | "test";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function GlassSessionTypeBadge({
  type,
  size = "md",
  className,
}: GlassSessionTypeBadgeProps) {
  const typeConfig = {
    practice: { label: "FP", variant: "info" as const, color: "#3B82F6" },
    qualifying: { label: "QUALI", variant: "accent" as const, color: "#F52232" },
    sprint: { label: "SPRINT", variant: "warning" as const, color: "#F59E0B" },
    race: { label: "RACE", variant: "success" as const, color: "#10B981" },
    test: { label: "TEST", variant: "default" as const, color: "#8A8A8A" },
  };

  const config = typeConfig[type];

  return (
    <GlassBadge
      variant={config.variant}
      size={size}
      className={className}
      dot
      dotColor={config.color}
    >
      {config.label}
    </GlassBadge>
  );
}