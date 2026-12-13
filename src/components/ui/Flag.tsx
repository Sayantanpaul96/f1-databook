"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface FlagProps extends HTMLAttributes<HTMLSpanElement> {
  code: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "rectangle" | "circle" | "square";
  showLabel?: boolean;
  label?: string;
}

const sizeStyles = {
  sm: "w-5 h-3.5",
  md: "w-8 h-5.5",
  lg: "w-12 h-8",
  xl: "w-16 h-11",
};

const variantStyles = {
  rectangle: "rounded-sm",
  circle: "rounded-full",
  square: "rounded-none",
};

const countryFlags: Record<string, string> = {
  ARE: "🇦🇪", AUS: "🇦🇺", AUT: "🇦🇹", AZE: "🇦🇿", BHR: "🇧🇭", BEL: "🇧🇪",
  BRA: "🇧🇷", CAN: "🇨🇦", CHE: "🇨🇭", CHN: "🇨🇳", COL: "🇨🇴", CZE: "🇨🇿",
  DEU: "🇩🇪", DNK: "🇩🇰", ESP: "🇪🇸", FIN: "🇫🇮", FRA: "🇫🇷", GBR: "🇬🇧",
  HUN: "🇭🇺", ITA: "🇮🇹", JPN: "🇯🇵", KOR: "🇰🇷", MEX: "🇲🇽", MON: "🇲🇨",
  NLD: "🇳🇱", NOR: "🇳🇴", NZL: "🇳🇿", POL: "🇵🇱", PRT: "🇵🇹", QAT: "🇶🇦",
  ROU: "🇷🇴", RUS: "🇷🇺", SAU: "🇸🇦", SGP: "🇸🇬", SWE: "🇸🇪", THA: "🇹🇭",
  TUR: "🇹🇷", USA: "🇺🇸", ZAF: "🇿🇦",
};

export const Flag = forwardRef<HTMLSpanElement, FlagProps>(
  ({ className, code, size = "md", variant = "rectangle", showLabel = false, label, ...props }, ref) => {
    const flagEmoji = countryFlags[code.toUpperCase()] || "🏳️";
    const displayLabel = label || code.toUpperCase();

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-2 font-mono",
          sizeStyles[size],
          variantStyles[variant],
          "overflow-hidden bg-surface-elevated border border-default",
          className
        )}
        {...props}
      >
        <span
          className="flex items-center justify-center select-none"
          style={{ fontSize: "1em", lineHeight: 1 }}
          aria-hidden="true"
        >
          {flagEmoji}
        </span>
        {showLabel && (
          <span className="text-label text-primary whitespace-nowrap">
            {displayLabel}
          </span>
        )}
      </span>
    );
  }
);

Flag.displayName = "Flag";

export interface FlagTextProps extends HTMLAttributes<HTMLSpanElement> {
  code: string;
  size?: "sm" | "md" | "lg";
  gap?: number;
}

export const FlagText = forwardRef<HTMLSpanElement, FlagTextProps>(
  ({ className, code, size = "md", gap = 2, children, ...props }, ref) => {
    const flagEmoji = countryFlags[code.toUpperCase()] || "🏳️";

    return (
      <span
        ref={ref}
        className={cn("inline-flex items-center gap-2", className)}
        {...props}
      >
        <span
          className={cn("flex-shrink-0", size === "sm" && "text-base", size === "md" && "text-lg", size === "lg" && "text-xl")}
          aria-hidden="true"
        >
          {flagEmoji}
        </span>
        <span className="font-mono text-label text-primary">{code.toUpperCase()}</span>
        {children}
      </span>
    );
  }
);

FlagText.displayName = "FlagText";