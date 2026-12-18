"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { GlassButton } from "./GlassButton";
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
  RefreshCw,
  X,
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
  dismissible?: boolean;
  onDismiss?: () => void;
}

const sizeStyles = {
  sm: "p-4",
  md: "p-8",
  lg: "p-12",
  full: "flex min-h-[50vh] items-center justify-center p-8",
};

const variantConfigs = {
  error: { color: "text-error", glow: "shadow-error-glow", bg: "bg-error/10", border: "border-error/20" },
  warning: { color: "text-warning", glow: "shadow-warning-glow", bg: "bg-warning/10", border: "border-warning/20" },
  info: { color: "text-info", glow: "shadow-info-glow", bg: "bg-info/10", border: "border-info/20" },
  offline: { color: "text-warning", glow: "shadow-warning-glow", bg: "bg-warning/10", border: "border-warning/20" },
  notfound: { color: "text-muted", glow: "", bg: "bg-white/5", border: "border-hairline" },
};

const variantIcons = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  offline: WifiOff,
  notfound: FileText,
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
      dismissible = false,
      onDismiss,
      children,
      ...props
    },
    ref
  ) => {
    const IconComponent = variantIcons[variant];
    const config = variantConfigs[variant];

    return (
      <div
        ref={ref}
        className={cn(
          "glass flex flex-col items-center text-center gap-4 state-display-enter",
          config.bg,
          config.border,
          config.glow,
          sizeStyles[size],
          className
        )}
        role="alert"
        {...props}
      >
        {dismissible && onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="absolute top-4 right-4 p-1 rounded-full text-muted hover:text-primary hover:bg-white/10 transition-all duration-fast"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {icon || (
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-full border",
              size === "sm" && "h-8 w-8",
              size === "lg" && "h-16 w-16",
              size === "full" && "h-20 w-20",
              config.color,
              config.border
            )}
            aria-hidden="true"
          >
            <IconComponent className={cn("h-6 w-6", size === "sm" && "h-4 w-4", size === "lg" && "h-8 w-8", size === "full" && "h-10 w-10")} />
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

/** GlassErrorState - pre-configured glass error with retry */
export function GlassErrorState({
  title = "Something went wrong",
  message = "We couldn't load the data. Please try again.",
  onRetry,
  dismissible = true,
  onDismiss,
  size = "md",
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  dismissible?: boolean;
  onDismiss?: () => void;
  size?: "sm" | "md" | "lg" | "full";
  className?: string;
}) {
  return (
    <ErrorState
      title={title}
      message={message}
      variant="error"
      size={size}
      dismissible={dismissible}
      onDismiss={onDismiss}
      className={className}
      action={
        onRetry && (
          <GlassButton variant="primary" size="sm" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={onRetry}>
            Try Again
          </GlassButton>
        )
      }
    />
  );
}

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
          "glass flex flex-col items-center text-center gap-4 state-display-enter",
          "bg-white/5 border-hairline",
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {illustration || (
          <div
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full border border-hairline bg-white/5",
              size === "sm" && "h-10 w-10",
              size === "lg" && "h-20 w-20",
              size === "full" && "h-24 w-24",
              "text-muted/50"
            )}
            aria-hidden="true"
          >
            <IconComponent className={cn("h-8 w-8", size === "sm" && "h-5 w-5", size === "lg" && "h-10 w-10", size === "full" && "h-12 w-12")} />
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

/** GlassEmptyState - pre-configured glass empty state */
export function GlassEmptyState({
  title = "No data to display",
  message = "There's nothing here yet. Check back later or try a different filter.",
  action,
  size = "md",
  className,
}: {
  title?: string;
  message?: string;
  action?: ReactNode;
  size?: "sm" | "md" | "lg" | "full";
  className?: string;
}) {
  return (
    <EmptyState
      title={title}
      message={message}
      variant="default"
      size={size}
      className={className}
      action={action}
    />
  );
}

export interface LoadingStateProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  variant?: "spinner" | "dots" | "bar" | "pulse" | "skeleton" | "shimmer";
  size?: "sm" | "md" | "lg" | "full";
  overlay?: boolean;
  glass?: boolean;
}

export const LoadingState = forwardRef<HTMLDivElement, LoadingStateProps>(
  (
    { className, label, variant = "spinner", size = "md", overlay = false, glass = true, children, ...props },
    ref
  ) => {
    const baseClass = cn(
      "flex flex-col items-center justify-center gap-4",
      size === "full" && "min-h-[50vh]",
      overlay && "absolute inset-0 z-modal",
      overlay && glass && "glass bg-main/80 backdrop-blur-sm",
      overlay && !glass && "bg-background/80 backdrop-blur-sm",
      className
    );

    if (variant === "skeleton") {
      return (
        <div ref={ref} className={baseClass} {...props}>
          {children || (
            <>
              <div className="h-8 w-3/4 max-w-xs animate-pulse rounded bg-white/5" />
              <div className="h-4 w-1/2 max-w-sm animate-pulse rounded bg-white/5 mt-3" />
              <div className="h-4 w-1/3 max-w-xs animate-pulse rounded bg-white/5 mt-2" />
            </>
          )}
        </div>
      );
    }

    if (variant === "shimmer") {
      return (
        <div ref={ref} className={baseClass} {...props}>
          <div className="w-full max-w-md space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-12 w-full rounded-lg shimmer"
                style={{
                  background: "linear-gradient(90deg, var(--color-surface-base) 0%, var(--color-surface-elevated) 50%, var(--color-surface-base) 100%)",
                  backgroundSize: "200% 100%",
                }}
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(baseClass, glass && "state-display-enter")}
        {...props}
      >
        <Loader variant={variant} size={size === "full" ? "lg" : size} label={label} />
        {children}
      </div>
    );
  }
);

LoadingState.displayName = "LoadingState";

/** GlassLoadingState - pre-configured glass loading */
export function GlassLoadingState({
  label = "Loading…",
  variant = "spinner",
  size = "md",
  overlay = false,
  className,
}: {
  label?: string;
  variant?: "spinner" | "dots" | "bar" | "pulse";
  size?: "sm" | "md" | "lg" | "full";
  overlay?: boolean;
  className?: string;
}) {
  return (
    <LoadingState
      label={label}
      variant={variant}
      size={size}
      overlay={overlay}
      glass={true}
      className={className}
    />
  );
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded bg-white/5", className)}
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
            "h-4 rounded bg-white/5 animate-pulse",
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
    <div className={cn("glass rounded-xl p-6 space-y-4 animate-pulse", className)} {...props}>
      <div className="h-8 w-1/3 rounded bg-white/5" />
      <div className="h-4 w-full rounded bg-white/5" />
      <div className="h-4 w-2/3 rounded bg-white/5" />
      <div className="h-4 w-1/2 rounded bg-white/5" />
    </div>
  );
}

export function SkeletonImage({ className, aspectRatio = "16/9", ...props }: { aspectRatio?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("glass rounded-lg overflow-hidden animate-pulse", className)}
      style={{ aspectRatio } as React.CSSProperties}
      {...props}
    />
  );
}

export function SkeletonGrid({ cols = 3, rows = 2, gap = "md", className, ...props }: { cols?: number; rows?: number; gap?: "sm" | "md" | "lg" } & HTMLAttributes<HTMLDivElement>) {
  const gapStyles = { sm: "gap-4", md: "gap-6", lg: "gap-8" };
  return (
    <div
      className={cn("grid", `grid-cols-1 sm:grid-cols-2 lg:grid-cols-${cols}`, gapStyles[gap], className)}
      {...props}
    >
      {Array.from({ length: cols * rows }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}