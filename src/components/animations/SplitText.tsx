"use client";

import { useEffect, useRef, type HTMLAttributes, forwardRef } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface SplitTextProps extends HTMLAttributes<HTMLDivElement> {
  text: string;
  as?: "div" | "p" | "h1" | "h2" | "h3" | "h4" | "span";
  split?: "chars" | "words" | "lines";
  className?: string;
  delay?: number;
  duration?: number;
  ease?: string;
  stagger?: number;
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  onComplete?: () => void;
}

const SplitTextComponent = forwardRef<HTMLDivElement, SplitTextProps>(
  (
    {
      text,
      as: Component = "div",
      split = "words",
      className,
      delay = 0,
      duration = 0.8,
      ease = "expo.out",
      stagger = 0.05,
      from = { opacity: 0, y: 30, rotateX: -90 },
      to = { opacity: 1, y: 0, rotateX: 0 },
      onComplete,
      children,
      ...props
    },
    ref
  ) => {
    const elementRef = useRef<HTMLElement>(null);
    const prefersReduced = useReducedMotion();
    const animationRef = useRef<gsap.core.Timeline | null>(null);

    useEffect(() => {
      const el = elementRef.current;
      if (!el || prefersReduced) return;

      const splitText = text
        .split(split === "chars" ? "" : split === "words" ? " " : "\n")
        .filter((part) => part.length > 0 || split === "chars");

      el.innerHTML = splitText
        .map((part) => {
          const content = part === " " ? "&nbsp;" : part;
          return `<span style="display: inline-block; white-space: nowrap;">${content}</span>`;
        })
        .join(split === "words" ? " " : "");

      const spans = el.querySelectorAll("span");

      animationRef.current = gsap.timeline({ onComplete });

      animationRef.current.fromTo(
        spans,
        from,
        {
          ...to,
          duration,
          ease,
          stagger,
          delay,
        }
      );

      return () => {
        animationRef.current?.kill();
      };
    }, [text, split, delay, duration, ease, stagger, from, to, onComplete, prefersReduced]);

    return (
      <Component
        ref={(el) => {
          elementRef.current = el;
          if (ref) {
            if (typeof ref === "function") ref(el);
            else ref.current = el;
          }
        }}
        className={cn("overflow-hidden", className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

SplitTextComponent.displayName = "SplitText";

export const SplitText = SplitTextComponent;

export interface SplitTextLinesProps extends Omit<SplitTextProps, "split"> {
  lineClassName?: string;
}

const SplitTextLinesComponent = forwardRef<HTMLDivElement, SplitTextLinesProps>(
  ({ text, lineClassName, ...props }, ref) => (
    <SplitText ref={ref} text={text} split="lines" {...props} />
  )
);

SplitTextLinesComponent.displayName = "SplitTextLines";

export const SplitTextLines = SplitTextLinesComponent;

export interface SplitTextWordsProps extends Omit<SplitTextProps, "split"> {
  wordClassName?: string;
}

const SplitTextWordsComponent = forwardRef<HTMLDivElement, SplitTextWordsProps>(
  ({ text, wordClassName, ...props }, ref) => (
    <SplitText ref={ref} text={text} split="words" {...props} />
  )
);

SplitTextWordsComponent.displayName = "SplitTextWords";

export const SplitTextWords = SplitTextWordsComponent;

export interface SplitTextCharsProps extends Omit<SplitTextProps, "split"> {
  charClassName?: string;
}

const SplitTextCharsComponent = forwardRef<HTMLDivElement, SplitTextCharsProps>(
  ({ text, charClassName, ...props }, ref) => (
    <SplitText ref={ref} text={text} split="chars" {...props} />
  )
);

SplitTextCharsComponent.displayName = "SplitTextChars";

export const SplitTextChars = SplitTextCharsComponent;