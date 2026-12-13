"use client";

import { useEffect, useRef, useState, type SVGAttributes, forwardRef } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface PathDrawingProps extends SVGAttributes<SVGPathElement> {
  path: string;
  duration?: number;
  ease?: string;
  delay?: number;
  strokeWidth?: number;
  strokeColor?: string;
  fill?: string;
  trigger?: "mount" | "viewport";
  threshold?: number;
  onComplete?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const PathDrawingComponent = forwardRef<SVGPathElement, PathDrawingProps>(
  (
    {
      path,
      duration = 2,
      ease = "power2.inOut",
      delay = 0,
      strokeWidth = 2,
      strokeColor = "currentColor",
      fill = "none",
      trigger = "mount",
      threshold = 0.1,
      onComplete,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const pathRef = useRef<SVGPathElement>(null);
    const prefersReduced = useReducedMotion();
    const [pathLength, setPathLength] = useState(0);
    const observerRef = useRef<IntersectionObserver | null>(null);
    const animationRef = useRef<gsap.core.Tween | null>(null);
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
      const el = pathRef.current;
      if (!el) return;

      const length = el.getTotalLength();
      setPathLength(length);

      if (prefersReduced) {
        el.style.strokeDasharray = `${length} ${length}`;
        el.style.strokeDashoffset = "0";
        return;
      }

      gsap.set(el, {
        strokeDasharray: `${length} ${length}`,
        strokeDashoffset: length,
      });

      const animate = () => {
        if (hasAnimated) return;
        setHasAnimated(true);

        animationRef.current = gsap.to(el, {
          strokeDashoffset: 0,
          duration,
          ease,
          delay,
          onComplete,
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
    }, [path, duration, ease, delay, trigger, threshold, onComplete, prefersReduced, hasAnimated]);

    if (prefersReduced && pathLength > 0) {
      return (
        <path
          ref={(el) => {
            pathRef.current = el;
            if (ref) {
              if (typeof ref === "function") ref(el);
              else ref.current = el;
            }
          }}
          d={path}
          strokeWidth={strokeWidth}
          stroke={strokeColor}
          fill={fill}
          style={{
            ...style,
            strokeDasharray: `${pathLength} ${pathLength}`,
            strokeDashoffset: 0,
          }}
          className={cn(className)}
          {...props}
        />
      );
    }

    return (
      <path
        ref={(el) => {
          pathRef.current = el;
          if (ref) {
            if (typeof ref === "function") ref(el);
            else ref.current = el;
          }
        }}
        d={path}
        strokeWidth={strokeWidth}
        stroke={strokeColor}
        fill={fill}
        style={style}
        className={cn(className)}
        {...props}
      />
    );
  }
);

PathDrawingComponent.displayName = "PathDrawing";

export const PathDrawing = PathDrawingComponent;

export interface CircuitSVGProps extends SVGAttributes<SVGSVGElement> {
  viewBox?: string;
  trackPath: string;
  sectorPaths?: string[];
  cornerMarkers?: Array<{ x: number; y: number; number: number; name?: string }>;
  startFinish?: { x: number; y: number; rotation?: number };
  direction?: "clockwise" | "counterclockwise";
  animateTrack?: boolean;
  trackDuration?: number;
  trackColour?: string;
  sectorColours?: string[];
  showCorners?: boolean;
  showSectors?: boolean;
  interactive?: boolean;
  onCornerHover?: (corner: { number: number; name?: string; x: number; y: number }) => void;
  onSectorHover?: (sector: number) => void;
  className?: string;
}

const CircuitSVGComponent = forwardRef<SVGSVGElement, CircuitSVGProps>(
  (
    {
      trackPath,
      sectorPaths = [],
      cornerMarkers = [],
      startFinish,
      direction = "clockwise",
      animateTrack = true,
      trackDuration = 2,
      trackColour = "currentColor",
      sectorColours = [],
      showCorners = true,
      showSectors = false,
      interactive = false,
      onCornerHover,
      onSectorHover,
      viewBox = "0 0 1000 1000",
      className,
      children,
      ...props
    },
    ref
  ) => {
    const prefersReduced = useReducedMotion();

    return (
      <svg
        ref={ref}
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className={cn("w-full h-auto", className)}
        role="img"
        aria-label="Circuit layout"
        {...props}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill={trackColour} />
          </marker>
        </defs>

        {sectorPaths.map((sectorPath, index) => (
          <PathDrawing
            key={`sector-${index}`}
            path={sectorPath}
            duration={trackDuration * 0.5}
            delay={animateTrack ? trackDuration * 0.8 + index * 0.2 : 0}
            strokeWidth={3}
            strokeColor={sectorColours[index] || trackColour}
            fill="none"
            trigger={animateTrack ? "mount" : "viewport"}
            className="opacity-50"
          />
        ))}

        <PathDrawing
          path={trackPath}
          duration={trackDuration}
          delay={animateTrack ? 0 : 0}
          strokeWidth={4}
          strokeColor={trackColour}
          fill="none"
          trigger={animateTrack ? "mount" : "viewport"}
          className={cn(
            "filter drop-shadow(0 0 8px currentColor)",
            animateTrack && "marker-end:url(#arrowhead)"
          )}
        />

        {showCorners && cornerMarkers.map((corner) => (
          <g
            key={`corner-${corner.number}`}
            className={interactive ? "cursor-pointer" : ""}
            onMouseEnter={() => onCornerHover?.(corner)}
            onFocus={() => onCornerHover?.(corner)}
          >
            <circle
              cx={corner.x}
              cy={corner.y}
              r={interactive ? 8 : 5}
              fill={trackColour}
              className={cn(
                "transition-all duration-fast",
                interactive && "hover:r-10 hover:shadow-glow"
              )}
            />
            {interactive && (
              <text
                x={corner.x}
                y={corner.y - 15}
                textAnchor="middle"
                className="font-mono text-micro text-primary opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              >
                T{corner.number}
              </text>
            )}
          </g>
        ))}

        {startFinish && (
          <g>
            <line
              x1={startFinish.x - 30}
              y1={startFinish.y}
              x2={startFinish.x + 30}
              y2={startFinish.y}
              stroke={trackColour}
              strokeWidth={3}
              strokeDasharray="10 5"
            />
            <text
              x={startFinish.x}
              y={startFinish.y - 40}
              textAnchor="middle"
              className="font-mono text-label text-accent"
              transform={`rotate(${startFinish.rotation || 0} ${startFinish.x} ${startFinish.y - 40})`}
            >
              START / FINISH
            </text>
          </g>
        )}

        {children}
      </svg>
    );
  }
);

CircuitSVGComponent.displayName = "CircuitSVG";

export const CircuitSVG = CircuitSVGComponent;