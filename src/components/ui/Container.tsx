"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  padding?: "none" | "sm" | "md" | "lg" | "xl";
  as?: "div" | "main" | "section" | "article" | "header" | "footer";
}

const sizeStyles = {
  sm: "max-w-[640px]",
  md: "max-w-[768px]",
  lg: "max-w-[1024px]",
  xl: "max-w-[1280px]",
  "2xl": "max-w-[1536px]",
  full: "max-w-full",
};

const paddingStyles = {
  none: "px-0",
  sm: "px-4",
  md: "px-6",
  lg: "px-8",
  xl: "px-12",
};

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  (
    {
      className,
      size = "xl",
      padding = "md",
      as: Component = "div",
      children,
      ...props
    },
    ref
  ) => {
    return (
      <Component
        ref={ref}
        className={cn(
          "mx-auto w-full",
          sizeStyles[size],
          paddingStyles[padding],
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Container.displayName = "Container";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  paddingY?: "none" | "sm" | "md" | "lg" | "xl" | "2xl";
  paddingX?: "none" | "sm" | "md" | "lg" | "xl";
  background?: "default" | "surface" | "elevated" | "gradient" | "team";
  teamColour?: string;
}

const paddingYStyles = {
  none: "py-0",
  sm: "py-8",
  md: "py-12",
  lg: "py-16",
  xl: "py-24",
  "2xl": "py-32",
};

const paddingXStyles = {
  none: "px-0",
  sm: "px-4",
  md: "px-6",
  lg: "px-8",
  xl: "px-12",
};

const backgroundStyles = {
  default: "bg-background",
  surface: "bg-surface",
  elevated: "bg-surface-elevated",
  gradient: "gradient-radial",
  team: "gradient-team",
};

export const Section = forwardRef<HTMLElement, SectionProps>(
  (
    {
      className,
      size = "2xl",
      paddingY = "lg",
      paddingX = "md",
      background = "default",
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
      <section
        ref={ref}
        className={cn(
          "w-full",
          sizeStyles[size],
          paddingYStyles[paddingY],
          paddingXStyles[paddingX],
          backgroundStyles[background],
          className
        )}
        style={mergedStyle}
        {...props}
      >
        {children}
      </section>
    );
  }
);

Section.displayName = "Section";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  gap?: "none" | "sm" | "md" | "lg" | "xl";
  responsive?: boolean;
}

const columnsStyles = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
  6: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
  12: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6",
};

const gapStyles = {
  none: "gap-0",
  sm: "gap-3",
  md: "gap-6",
  lg: "gap-8",
  xl: "gap-12",
};

export const Grid = forwardRef<HTMLDivElement, GridProps>(
  (
    { className, columns = 3, gap = "md", responsive = true, children, ...props },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "grid",
          responsive ? columnsStyles[columns] : `grid-cols-${columns}`,
          gapStyles[gap],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Grid.displayName = "Grid";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: "vertical" | "horizontal";
  gap?: "none" | "sm" | "md" | "lg" | "xl";
  align?: "start" | "center" | "end" | "stretch";
  justify?: "start" | "center" | "end" | "between" | "around";
  wrap?: boolean;
}

const directionStyles = {
  vertical: "flex-col",
  horizontal: "flex-row",
};

const gapStylesStack = {
  none: "gap-0",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
  xl: "gap-8",
};

const alignStyles = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const justifyStyles = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
};

export const Stack = forwardRef<HTMLDivElement, StackProps>(
  (
    {
      className,
      direction = "vertical",
      gap = "md",
      align = "stretch",
      justify = "start",
      wrap = false,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex",
          directionStyles[direction],
          gapStylesStack[gap],
          alignStyles[align],
          justifyStyles[justify],
          wrap && "flex-wrap",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Stack.displayName = "Stack";