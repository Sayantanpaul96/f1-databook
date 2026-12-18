"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { Loader } from "./Loader";
import {
  AlertCircle,
  AlertTriangle,
  Info,
  Search,
  Database,
  WifiOff,
  FileText,
  User,
  Flag,
  Trophy,
  CircuitBoard,
} from "lucide-react";

interface IconMap {
  error: typeof AlertCircle;
  warning: typeof AlertTriangle;
  info: typeof Info;
  empty: typeof Search;
  loading: typeof Database;
  offline: typeof WifiOff;
  notfound: typeof FileText;
  driver: typeof User;
  circuit: typeof Flag;
  championship: typeof Trophy;
  race: typeof CircuitBoard;
}

const icons: IconMap = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  empty: Search,
  loading: Database,
  offline: WifiOff,
  notfound: FileText,
  driver: User,
  circuit: Flag,
  championship: Trophy,
  race: CircuitBoard,
};

export interface ErrorStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  message?: string;
  variant?: "error" | "warning" | "info" | "offline" | "notfound";
  action?: ReactNode;
  icon?: ReactNode;
  size?: "sm" | "md" | "lg" | "full";
}

const sizeStyles = {
  sm: "p-4",
  md: "p-8",
  lg: "p-12",
  full: "flex min-h-[50vh] items-center justify-center p-8",
};

const variantIcons = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  offline: WifiOff,
  notfound: FileText,
};

const variantColors = {
  error: "text-red-400",
  warning: "text-yellow-400",
  info: "text-blue-400",
  offline: "text-orange-400",
  notfound: "text-muted-grey",
};

export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  (
    {
      className,
      title,
      message,
      variant = "error",
      action,
      icon,
      size = "md",
      children,
      ...props
    },
    ref
  ) => {
    const IconComponent = variantIcons[variant];

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center text-center gap-4 state-display",
          sizeStyles[size],
          className
        )}
        role="alert"
        style={{
          opacity: 1,
          transform: "translateY(0)",
        } as React.CSSProperties}
        {...props}
      >
        {icon || (
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-full bg-surface-elevated border border-default",
              size === "sm" && "h-8 w-8",
              size === "lg" && "h-16 w-16",
              size === "full" && "h-20 w-20",
              variantColors[variant]
            )}
            aria-hidden="true"
          >
            <IconComponent className="h-6 w-6" size={size === "sm" ? 20 : size === "lg" ? 28 : 24} />
          </div>
        )}
        <div>
          {title && (
            <h2 className={cn("font-display text-heading-md", size === "sm" && "text-heading-sm", size === "lg" && "text-heading-lg", size === "full" && "text-display-md")}>
              {title}
            </h2>
          )}
          {message && (
            <p className={cn("mt-2 text-body text-secondary max-w-md", size === "sm" && "text-body-sm", size === "lg" && "text-body-lg")}>
              {message}
            </p>
          )}
        </div>
        {action && <div className="mt-4">{action}</div>}
        {children}
      </div>
    );
  }
);

ErrorState.displayName = "ErrorState";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  message?: string;
  variant?: "default" | "driver" | "circuit" | "championship" | "race";
  action?: ReactNode;
  icon?: ReactNode;
  size?: "sm" | "md" | "lg" | "full";
  illustration?: ReactNode;
}

const variantEmptyIcons = {
  default: Search,
  driver: User,
  circuit: Flag,
  championship: Trophy,
  race: CircuitBoard,
};

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      className,
      title = "Nothing found",
      message,
      variant = "default",
      action,
      icon,
      size = "md",
      illustration,
      children,
      ...props
    },
    ref
  ) => {
    const IconComponent = variantEmptyIcons[variant];

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center text-center gap-4 state-display",
          sizeStyles[size],
          className
        )}
        style={{
          opacity: 1,
          transform: "translateY(0)",
        } as React.CSSProperties}
        {...props}
      >
        {illustration || (
          <div
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full bg-surface-elevated border border-default/50",
              size === "sm" && "h-10 w-10",
              size === "lg" && "h-20 w-20",
              size === "full" && "h-24 w-24",
              "text-muted-grey/50"
            )}
            aria-hidden="true"
          >
            <IconComponent className="h-8 w-8" size={size === "sm" ? 24 : size === "lg" ? 32 : 28} />
          </div>
        )}
        <div>
          <h2 className={cn("font-display text-heading-md", size === "sm" && "text-heading-sm", size === "lg" && "text-heading-lg", size === "full" && "text-display-md")}>
            {title}
          </h2>
          {message && (
            <p className={cn("mt-2 text-body text-secondary max-w-md", size === "sm" && "text-body-sm", size === "lg" && "text-body-lg")}>
              {message}
            </p>
          )}
        </div>
        {action && <div className="mt-4">{action}</div>}
        {children}
      </div>
    );
  }
);

EmptyState.displayName = "EmptyState";

export interface LoadingStateProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  variant?: "spinner" | "dots" | "bar" | "pulse" | "skeleton";
  size?: "sm" | "md" | "lg" | "full";
  overlay?: boolean;
}

export const LoadingState = forwardRef<HTMLDivElement, LoadingStateProps>(
  (
    { className, label, variant = "spinner", size = "md", overlay = false, children, ...props },
    ref
  ) => {
    const baseClass = cn(
      "flex flex-col items-center justify-center gap-4",
      size === "full" && "min-h-[50vh]",
      overlay && "absolute inset-0 bg-background/80 backdrop-blur-sm z-modal",
      className
    );

    if (variant === "skeleton") {
      return (
        <div ref={ref} className={baseClass} {...props}>
          {children || (
            <>
              <div className="h-8 w-3/4 max-w-xs animate-pulse rounded bg-surface-elevated" />
              <div className="h-4 w-1/2 max-w-sm animate-pulse rounded bg-surface-elevated mt-3" />
              <div className="h-4 w-1/3 max-w-xs animate-pulse rounded bg-surface-elevated mt-2" />
            </>
          )}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(baseClass, "state-display")}
        style={{
          opacity: 1,
          transform: "translateY(0)",
        } as React.CSSProperties}
        {...props}
      >
        <Loader variant={variant} size={size === "full" ? "lg" : size} label={label} />
        {children}
      </div>
    );
  }
);

LoadingState.displayName = "LoadingState";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded bg-surface-elevated", className)}
      {...props}
    />
  );
}

export function SkeletonText({ lines = 3, className, ...props }: { lines?: number } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("space-y-2", className)} {...props}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-4 rounded bg-surface-elevated animate-pulse",
            i === lines - 1 && "w-3/4",
            i < lines - 1 && "w-full"
          )}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-lg bg-surface p-6 space-y-4 animate-pulse", className)} {...props}>
      <div className="h-8 w-1/3 rounded bg-surface-elevated" />
      <div className="h-4 w-full rounded bg-surface-elevated" />
      <div className="h-4 w-2/3 rounded bg-surface-elevated" />
      <div className="h-4 w-1/2 rounded bg-surface-elevated" />
    </div>
  );
}

export function SkeletonImage({ className, aspectRatio = "16/9", ...props }: { aspectRatio?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("relative overflow-hidden rounded-lg bg-surface-elevated animate-pulse", className)}
      style={{ aspectRatio } as React.CSSProperties}
      {...props}
    />
  );
}