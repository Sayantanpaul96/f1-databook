"use client";

import { useEffect, useRef, type HTMLAttributes, forwardRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "./AnimationProvider";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface ParallaxProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  speed?: number;
  direction?: "vertical" | "horizontal";
  start?: string;
  end?: string;
  scrub?: boolean | number;
  className?: string;
}

const ParallaxComponent = forwardRef<HTMLDivElement, ParallaxProps>(
  (
    {
      children,
      speed = 0.3,
      direction = "vertical",
      start = "top bottom",
      end = "bottom top",
      scrub = true,
      className,
      ...props
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const prefersReduced = useReducedMotion();
    const ctxRef = useRef<gsap.Context | null>(null);

    useEffect(() => {
      if (prefersReduced || !containerRef.current || !contentRef.current) return;

      ctxRef.current = gsap.context(() => {
        gsap.to(contentRef.current, {
          yPercent: direction === "vertical" ? -100 * speed : 0,
          xPercent: direction === "horizontal" ? -100 * speed : 0,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start,
            end,
            scrub,
            invalidateOnRefresh: true,
          },
        });
      });

      return () => {
        ctxRef.current?.revert();
      };
    }, [speed, direction, start, end, scrub, prefersReduced]);

    return (
      <div
        ref={containerRef}
        className={cn("relative overflow-hidden", className)}
        {...props}
      >
        <div
          ref={contentRef}
          className="will-change-transform"
          style={{ transform: "translateZ(0)" }}
        >
          {children}
        </div>
      </div>
    );
  }
);

ParallaxComponent.displayName = "Parallax";

export const Parallax = ParallaxComponent;

export interface ParallaxLayerProps extends HTMLAttributes<HTMLDivElement> {
  speed: number;
  offset?: number;
}

const ParallaxLayerComponent = forwardRef<HTMLDivElement, ParallaxLayerProps>(
  ({ children, speed, offset = 0, className, ...props }, ref) => {
    const elementRef = useRef<HTMLDivElement>(null);
    const prefersReduced = useReducedMotion();
    const ctxRef = useRef<gsap.Context | null>(null);

    useEffect(() => {
      if (prefersReduced || !elementRef.current) return;

      ctxRef.current = gsap.context(() => {
        gsap.to(elementRef.current, {
          yPercent: -100 * speed,
          ease: "none",
          scrollTrigger: {
            trigger: elementRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      return () => {
        ctxRef.current?.revert();
      };
    }, [speed, prefersReduced]);

    return (
      <div
        ref={(el) => {
          elementRef.current = el;
          if (ref) {
            if (typeof ref === "function") ref(el);
            else ref.current = el;
          }
        }}
        className={cn("will-change-transform", className)}
        style={{
          transform: `translateZ(0) translateY(${offset}px)`,
          ...props.style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

ParallaxLayerComponent.displayName = "ParallaxLayer";

export const ParallaxLayer = ParallaxLayerComponent;

export interface ParallaxContainerProps extends HTMLAttributes<HTMLDivElement> {
  layers: Array<{
    children: React.ReactNode;
    speed: number;
    offset?: number;
    className?: string;
  }>;
}

export function ParallaxContainer({ layers, className, ...props }: ParallaxContainerProps) {
  return (
    <div className={cn("relative overflow-hidden", className)} {...props}>
      {layers.map((layer, index) => (
        <ParallaxLayer key={index} speed={layer.speed} offset={layer.offset} className={layer.className}>
          {layer.children}
        </ParallaxLayer>
      ))}
    </div>
  );
}