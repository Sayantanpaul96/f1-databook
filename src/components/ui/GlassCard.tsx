"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Content to render inside the card */
  children: ReactNode;
  /** Additional className */
  className?: string;
  /** Team accent for dynamic theming (e.g., "mercedes", "ferrari") */
  team?: string;
  /** Custom team accent color (CSS variable --team-accent) */
  teamAccent?: string;
  /** Custom team glow color (CSS variable --team-glow) */
  teamGlow?: string;
  /** Whether the card has hover lift/glow effect */
  hover?: boolean;
  /** Whether to use stronger glass (more opaque) */
  strong?: boolean;
  /** Padding size */
  padding?: "none" | "sm" | "md" | "lg" | "xl";
  /** Border radius size */
  radius?: "md" | "lg" | "xl" | "2xl" | "full";
  /** Click handler - makes card interactive */
  onClick?: () => void;
  /** href for anchor card */
  href?: string;
  /** Whether card is a link */
  asLink?: boolean;
}

const paddingStyles = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
  xl: "p-10",
};

const radiusStyles = {
  md: "rounded-lg",
  lg: "rounded-xl",
  xl: "rounded-2xl",
  "2xl": "rounded-3xl",
  full: "rounded-full",
};

// Polymorphic ref type - using any to avoid complex ref typing issues
type GlassCardRef = React.Ref<any>;

export const GlassCard = forwardRef<GlassCardRef, GlassCardProps>(
  (
    {
      children,
      className,
      team,
      teamAccent,
      teamGlow,
      hover = false,
      strong = false,
      padding = "md",
      radius = "xl",
      onClick,
      href,
      asLink = false,
      ...props
    },
    ref
  ) => {
    const style = {
      ...(teamAccent ? { "--team-accent": teamAccent } : {}),
      ...(teamGlow ? { "--team-glow": teamGlow } : {}),
      ...(team ? { "--team-accent": `var(--color-${team})`, "--team-glow": `var(--color-${team}-glow)` } : {}),
    } as React.CSSProperties;

    const isAnchor = asLink && href;
    const isButton = onClick && !isAnchor;

    const baseClassName = cn(
      "glass-card",
      strong && "glass-strong",
      hover && "glass-card-hover specular",
      onClick && "cursor-pointer select-none",
      asLink && "cursor-pointer select-none",
      paddingStyles[padding],
      radiusStyles[radius],
      className
    );

    // Use type assertions to avoid complex polymorphic typing
    const restProps = props as Record<string, unknown>;

    if (isAnchor) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { onClick: _, ...anchorProps } = restProps;
      return (
        <a
          ref={ref as GlassCardRef}
          style={style}
          className={baseClassName}
          href={href}
          onClick={onClick}
          role="link"
          {...anchorProps}
        >
          {children}
        </a>
      );
    }

    if (isButton) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { href: _, ...buttonProps } = restProps;
      return (
        <button
          ref={ref as GlassCardRef}
          style={style}
          className={baseClassName}
          onClick={onClick}
          role="button"
          type="button"
          {...buttonProps}
        >
          {children}
        </button>
      );
    }

    // Default div
    return (
      <div
        ref={ref as GlassCardRef}
        style={style}
        className={baseClassName}
        {...restProps}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = "GlassCard";

/** GlassCard wrapper for header/footer sections */
export interface GlassSectionProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  team?: string;
  teamAccent?: string;
  teamGlow?: string;
  hover?: boolean;
}

export const GlassSection = forwardRef<HTMLDivElement, GlassSectionProps>(
  ({ children, className, team, teamAccent, teamGlow, hover = false, ...props }, ref) => {
    const style = {
      ...(teamAccent ? { "--team-accent": teamAccent } : {}),
      ...(teamGlow ? { "--team-glow": teamGlow } : {}),
      ...(team ? { "--team-accent": `var(--color-${team})`, "--team-glow": `var(--color-${team}-glow)` } : {}),
    } as React.CSSProperties;

    return (
      <div
        ref={ref}
        className={cn(
          "glass",
          hover && "glass-hover specular transition-all duration-base ease-out",
          className
        )}
        style={style}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassSection.displayName = "GlassSection";