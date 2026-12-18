"use client";

import { useState, useRef, useEffect, type ReactNode, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface GlassTabItem {
  /** Unique identifier for the tab */
  id: string;
  /** Tab label */
  label: string;
  /** Optional icon */
  icon?: ReactNode;
  /** Optional badge */
  badge?: ReactNode;
  /** Whether tab is disabled */
  disabled?: boolean;
  /** Aria label for the tab */
  ariaLabel?: string;
}

export interface GlassTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "ref"> {
  /** Tab items */
  tabs: GlassTabItem[];
  /** Currently active tab id */
  activeTab: string;
  /** Callback when active tab changes - accepts string or setState function */
  onChange: (tabId: string) => void | React.Dispatch<React.SetStateAction<string>>;
  /** Additional className */
  className?: string;
  /** Team accent for dynamic theming */
  team?: string;
  /** Custom team accent color */
  teamAccent?: string;
  /** Custom team glow color */
  teamGlow?: string;
  /** Variant */
  variant?: "default" | "pills" | "underline" | "segmented";
  /** Size */
  size?: "sm" | "md" | "lg";
  /** Full width */
  fullWidth?: boolean;
  /** Orientation */
  orientation?: "horizontal" | "vertical";
  /** Whether to animate indicator */
  animated?: boolean;
  /** Ref for the tabs container */
  ref?: React.Ref<HTMLDivElement>;
}

const sizeStyles = {
  sm: "px-3 py-1.5 text-micro gap-1",
  md: "px-4 py-2 text-label gap-1.5",
  lg: "px-6 py-3 text-body-sm gap-2",
};

const indicatorSizeStyles = {
  sm: "h-full",
  md: "h-full",
  lg: "h-full",
};

export function GlassTabs({
  tabs,
  activeTab,
  onChange,
  className,
  team,
  teamAccent,
  teamGlow,
  variant = "pills",
  size = "md",
  fullWidth = false,
  orientation = "horizontal",
  animated = true,
  children,
  ref,
  ...props
}: GlassTabsProps) {
  const indicatorRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicatorStyle, setIndicatorStyle] = useState<React.CSSProperties>({});
  const [underlineStyle, setUnderlineStyle] = useState<React.CSSProperties>({});

  const style = {
    ...(teamAccent ? { "--team-accent": teamAccent } : {}),
    ...(teamGlow ? { "--team-glow": teamGlow } : {}),
    ...(team ? { "--team-accent": `var(--color-${team})`, "--team-glow": `var(--color-${team}-glow)` } : {}),
  } as React.CSSProperties;

  // Update indicator position for pills/segmented
  useEffect(() => {
    if (!animated || variant === "underline") return;

    const activeTabEl = tabRefs.current.get(activeTab);
    const containerEl = indicatorRef.current?.parentElement;

    if (activeTabEl && containerEl && indicatorRef.current) {
      // Use offsetLeft/offsetWidth which are relative to the offsetParent (the container)
      // This correctly accounts for container padding unlike getBoundingClientRect()
      if (orientation === "horizontal") {
        setIndicatorStyle({
          width: `${activeTabEl.offsetWidth}px`,
          transform: `translateX(${activeTabEl.offsetLeft}px)`,
          opacity: 1,
        });
      } else {
        setIndicatorStyle({
          height: `${activeTabEl.offsetHeight}px`,
          transform: `translateY(${activeTabEl.offsetTop}px)`,
          opacity: 1,
        });
      }
    }
  }, [activeTab, animated, orientation, variant, tabs]);

  // Update underline indicator position
  useEffect(() => {
    if (!animated || variant !== "underline") return;

    const activeTabEl = tabRefs.current.get(activeTab);
    if (activeTabEl) {
      setUnderlineStyle({
        width: `${activeTabEl.offsetWidth}px`,
        transform: `translateX(${activeTabEl.offsetLeft}px)`,
      });
    }
  }, [activeTab, animated, variant, tabs]);

  // Initial mount
  useEffect(() => {
    if (animated && variant !== "underline") {
      // Force initial calculation
      setTimeout(() => {
        const activeTabEl = tabRefs.current.get(activeTab);
        const containerEl = indicatorRef.current?.parentElement;

        if (activeTabEl && containerEl && indicatorRef.current) {
          // Use offsetLeft/offsetWidth for consistent positioning
          if (orientation === "horizontal") {
            setIndicatorStyle({
              width: `${activeTabEl.offsetWidth}px`,
              transform: `translateX(${activeTabEl.offsetLeft}px)`,
              opacity: 1,
            });
          } else {
            setIndicatorStyle({
              height: `${activeTabEl.offsetHeight}px`,
              transform: `translateY(${activeTabEl.offsetTop}px)`,
              opacity: 1,
            });
          }
        }
      }, 0);
    }
    if (animated && variant === "underline") {
      setTimeout(() => {
        const activeTabEl = tabRefs.current.get(activeTab);
        if (activeTabEl) {
          setUnderlineStyle({
            width: `${activeTabEl.offsetWidth}px`,
            transform: `translateX(${activeTabEl.offsetLeft}px)`,
          });
        }
      }, 0);
    }
  }, [activeTab, animated, variant]);

  const handleTabClick = (tabId: string) => {
    const tab = tabs.find((t) => t.id === tabId);
    if (!tab?.disabled) {
      onChange(tabId);
    }
  };

  const isUnderline = variant === "underline";
  const isPills = variant === "pills";
  const isSegmented = variant === "segmented";

  return (
    <div
      ref={ref}
      className={cn(
        "glass",
        "relative",
        isPills && "rounded-xl p-1",
        isSegmented && "rounded-xl p-1",
        isUnderline && "rounded-lg",
        orientation === "horizontal" ? "flex items-center" : "flex flex-col items-stretch",
        fullWidth && "w-full",
        className
      )}
      style={style}
      role="tablist"
      aria-orientation={orientation}
      {...props}
    >
      {/* Animated indicator for pills/segmented */}
      {(isPills || isSegmented) && animated && (
        <div
          ref={indicatorRef}
          className={cn(
            "absolute top-1 bottom-1 rounded-lg",
            "bg-accent-primary",
            "transition-all duration-base ease-spring-gentle",
            "pointer-events-none",
            "z-0",
            indicatorSizeStyles[size],
            "shadow-glow"
          )}
          style={indicatorStyle}
          aria-hidden="true"
        />
      )}

      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        const isDisabled = tab.disabled;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              if (el) tabRefs.current.set(tab.id, el);
              else tabRefs.current.delete(tab.id);
            }}
            id={`tab-${tab.id}`}
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            aria-disabled={isDisabled}
            aria-label={tab.ariaLabel || tab.label}
            tabIndex={isActive ? 0 : -1}
            disabled={isDisabled}
            onClick={() => handleTabClick(tab.id)}
            className={cn(
              "relative flex items-center justify-center font-medium uppercase tracking-wide",
              "transition-all duration-fast ease-out",
              "focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:z-10",
              "disabled:opacity-40 disabled:cursor-not-allowed",
              "active:scale-[0.98] active:transition-none",
              "z-10",
              sizeStyles[size],
              orientation === "horizontal" ? "flex-1" : "w-full",
              isPills || isSegmented
                ? isActive
                  ? "text-inverse"
                  : "text-secondary hover:text-primary"
                : isUnderline
                ? isActive
                  ? "text-accent-primary border-b-2 border-accent-primary"
                  : "text-secondary hover:text-primary border-b-2 border-transparent"
                : "text-secondary hover:text-primary",
              tab.badge && "pr-6"
            )}
          >
            {tab.icon && !isDisabled && (
              <span className="flex-shrink-0" aria-hidden="true">{tab.icon}</span>
            )}
            <span>{tab.label}</span>
            {tab.badge && (
              <span
                className={cn(
                  "absolute right-2 flex items-center",
                  size === "sm" && "text-[0.55rem]",
                  size === "md" && "text-micro",
                  size === "lg" && "text-label"
                )}
                aria-hidden="true"
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}

      {/* Underline indicator for underline variant */}
      {isUnderline && animated && (
        <div
          className={cn(
            "absolute bottom-0 left-0 h-0.5",
            "bg-accent-primary",
            "transition-all duration-base ease-spring-gentle",
            "pointer-events-none",
            "shadow-glow"
          )}
          style={underlineStyle}
          aria-hidden="true"
        />
      )}

      {children}
    </div>
  );
}

/** GlassTabPanel - content panel for a tab */
export interface GlassTabPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Panel id (matches tab id) */
  id: string;
  /** Associated tab id */
  tabId: string;
  /** Panel content */
  children: ReactNode;
  /** Whether panel is active */
  active?: boolean;
  /** Hide when inactive (vs just visually hidden) */
  unmount?: boolean;
}

export function GlassTabPanel({
  id,
  tabId,
  children,
  active = false,
  unmount = false,
  className,
  ...props
}: GlassTabPanelProps) {
  if (unmount && !active) return null;

  return (
    <div
      id={`panel-${id}`}
      role="tabpanel"
      aria-labelledby={`tab-${tabId}`}
      hidden={!active}
      className={cn(
        "transition-all duration-base ease-out",
        active ? "opacity-100" : "opacity-0 pointer-events-none",
        !active && !unmount && "absolute inset-0 -z-10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** GlassTabSystem - complete tabs + panels system */
export interface GlassTabSystemProps {
  /** Tab items */
  tabs: GlassTabItem[];
  /** Default active tab */
  defaultTab?: string;
  /** Callback when active tab changes */
  onChange?: (tabId: string) => void;
  /** Additional className */
  className?: string;
  /** Team accent */
  team?: string;
  teamAccent?: string;
  teamGlow?: string;
  /** Variant */
  variant?: "default" | "pills" | "underline" | "segmented";
  /** Size */
  size?: "sm" | "md" | "lg";
  /** Full width */
  fullWidth?: boolean;
  /** Orientation */
  orientation?: "horizontal" | "vertical";
  /** Animated indicator */
  animated?: boolean;
  /** Render panel content */
  renderPanel: (tab: GlassTabItem) => ReactNode;
  /** Unmount inactive panels */
  unmountInactive?: boolean;
}

export function GlassTabSystem({
  tabs,
  defaultTab,
  onChange,
  className,
  team,
  teamAccent,
  teamGlow,
  variant = "pills",
  size = "md",
  fullWidth = false,
  orientation = "horizontal",
  animated = true,
  renderPanel,
  unmountInactive = false,
}: GlassTabSystemProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || "");

  const handleChange = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);
  };

  return (
    <div className={cn("w-full", className)}>
      <GlassTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={handleChange}
        team={team}
        teamAccent={teamAccent}
        teamGlow={teamGlow}
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        orientation={orientation}
        animated={animated}
      />
      <div className="relative mt-6" role="tabpanel-container">
        {tabs.map((tab) => (
          <GlassTabPanel
            key={tab.id}
            id={tab.id}
            tabId={tab.id}
            active={activeTab === tab.id}
            unmount={unmountInactive}
          >
            {renderPanel(tab)}
          </GlassTabPanel>
        ))}
      </div>
    </div>
  );
}