"use client";

import { useEffect, useRef, type ImgHTMLAttributes, forwardRef } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface ImageRevealProps extends ImgHTMLAttributes<HTMLImageElement> {
  variant?: "horizontal" | "vertical" | "scale" | "clip" | "parallax";
  delay?: number;
  duration?: number;
  ease?: string;
  trigger?: "mount" | "viewport";
  threshold?: number;
  rootMargin?: string;
}

const variantStyles = {
  horizontal: { initial: { clipPath: "inset(0 100% 0 0)" }, final: { clipPath: "inset(0 0% 0 0)" } },
  vertical: { initial: { clipPath: "inset(100% 0 0 0)" }, final: { clipPath: "inset(0% 0 0 0)" } },
  scale: { initial: { scale: 1.15 }, final: { scale: 1 } },
  clip: { initial: { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" }, final: { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" } },
  parallax: { initial: { y: 100 }, final: { y: 0 } },
};

const ImageRevealComponent = forwardRef<HTMLImageElement, ImageRevealProps>(
  (
    {
      src,
      alt = "",
      variant = "horizontal",
      delay = 0,
      duration = 1.2,
      ease = "expo.out",
      trigger = "mount",
      threshold = 0.1,
      rootMargin = "0px",
      className,
      style,
      onLoad,
      ...props
    },
    ref
  ) => {
    const imgRef = useRef<HTMLImageElement>(null);
    const hasAnimatedRef = useRef(false);
    const prefersReduced = useReducedMotion();

    useEffect(() => {
      const el = imgRef.current;
      if (!el || prefersReduced || hasAnimatedRef.current) return;

      const { initial, final } = variantStyles[variant];
      let observer: IntersectionObserver | null = null;

      const ctx = gsap.context(() => {
        const animate = () => {
          if (hasAnimatedRef.current) return;
          hasAnimatedRef.current = true;

          gsap.fromTo(el, initial, {
            ...final,
            duration,
            ease,
            delay,
            force3D: true,
            clearProps: "transform", // Keeps clean layout after animation
          });
        };

        if (trigger === "mount") {
          animate();
        } else {
          observer = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  animate();
                  observer?.disconnect();
                }
              });
            },
            { threshold, rootMargin }
          );
          observer.observe(el);
        }
      });

      return () => {
        observer?.disconnect();
        ctx.revert();
      };
    }, [variant, delay, duration, ease, trigger, threshold, rootMargin, prefersReduced]);

    return (
      <img
        ref={(el) => {
          imgRef.current = el;
          if (ref) {
            if (typeof ref === "function") ref(el);
            else ref.current = el;
          }
        }}
        src={src}
        alt={alt}
        className={cn("block max-w-full h-auto", className)}
        style={style}
        onLoad={onLoad}
        {...props}
      />
    );
  }
);

ImageRevealComponent.displayName = "ImageReveal";

export const ImageReveal = ImageRevealComponent;