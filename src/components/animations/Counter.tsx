"use client";

import { useEffect, useRef, useState, type HTMLAttributes, forwardRef } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface CounterProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  duration?: number;
  ease?: string;
  delay?: number;
  trigger?: "mount" | "viewport";
  threshold?: number;
  format?: (value: number) => string;
  className?: string;
  valueClassName?: string;
}

const CounterComponent = forwardRef<HTMLDivElement, CounterProps>(
  (
    {
      value,
      decimals = 0,
      prefix = "",
      suffix = "",
      separator = ",",
      duration = 1.5,
      ease = "expo.out",
      delay = 0,
      trigger = "mount",
      threshold = 0.1,
      format,
      className,
      valueClassName,
      children,
      ...props
    },
    ref
  ) => {
    const elementRef = useRef<HTMLDivElement>(null);
    const prefersReduced = useReducedMotion();
    const [displayValue, setDisplayValue] = useState(0);
    const hasAnimatedRef = useRef(false);
    const observerRef = useRef<IntersectionObserver | null>(null);
    const animationRef = useRef<gsap.core.Tween | null>(null);
    const objRef = useRef({ value: 0 });

    const formattedValue = format
      ? format(displayValue)
      : `${prefix}${displayValue.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
          useGrouping: true,
        })}${suffix}`;

    useEffect(() => {
      const el = elementRef.current;
      if (!el || prefersReduced || hasAnimatedRef.current) return;

      objRef.current.value = 0;

      const animate = () => {
        if (hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;

        animationRef.current = gsap.to(objRef.current, {
          value,
          duration,
          ease,
          delay,
          onUpdate: () => {
            setDisplayValue(
              Math.round(objRef.current.value * Math.pow(10, decimals)) / Math.pow(10, decimals)
            );
          },
          onComplete: () => setDisplayValue(value),
        });
      };

      if (trigger === "mount") {
        animate();
      } else {
        observerRef.current = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                animate();
                observerRef.current?.disconnect();
              }
            });
          },
          { threshold }
        );
        observerRef.current.observe(el);
      }

      return () => {
        animationRef.current?.kill();
        observerRef.current?.disconnect();
      };
    }, [value, decimals, duration, ease, delay, trigger, threshold, prefersReduced]);

    if (prefersReduced) {
      setDisplayValue(value);
    }

    return (
      <div
        ref={(el) => {
          elementRef.current = el;
          if (ref) {
            if (typeof ref === "function") ref(el);
            else ref.current = el;
          }
        }}
        className={cn("inline-block", className)}
        {...props}
      >
        <span
          className={cn(
            "font-display tabular-nums",
            valueClassName
          )}
          aria-live="polite"
          aria-atomic="true"
        >
          {formattedValue}
        </span>
        {children}
      </div>
    );
  }
);

CounterComponent.displayName = "Counter";

export const Counter = CounterComponent;

export interface CounterGroupProps extends HTMLAttributes<HTMLDivElement> {
  counters: Array<{
    value: number;
    label: string;
    prefix?: string;
    suffix?: string;
    decimals?: number;
    format?: (value: number) => string;
  }>;
  columns?: 1 | 2 | 3 | 4;
  gap?: "sm" | "md" | "lg";
  stagger?: number;
}

const CounterGroupComponent = forwardRef<HTMLDivElement, CounterGroupProps>(
  (
    {
      counters,
      columns = 3,
      gap = "md",
      stagger = 0.1,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const gapStyles = { sm: "gap-4", md: "gap-8", lg: "gap-12" };
    const columnStyles = {
      1: "grid-cols-1",
      2: "grid-cols-1 sm:grid-cols-2",
      3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "grid",
          columnStyles[columns],
          gapStyles[gap],
          className
        )}
        {...props}
      >
        {counters.map((counter, index) => (
          <div key={index} className="text-center" style={{ animationDelay: `${index * stagger}s` }}>
            <Counter
              value={counter.value}
              prefix={counter.prefix}
              suffix={counter.suffix}
              decimals={counter.decimals}
              format={counter.format}
              valueClassName="text-display-md text-primary"
              delay={index * stagger}
            />
            <p className="mt-2 text-label text-secondary">{counter.label}</p>
          </div>
        ))}
        {children}
      </div>
    );
  }
);

CounterGroupComponent.displayName = "CounterGroup";

export const CounterGroup = CounterGroupComponent;