"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { useReducedMotion } from "./AnimationProvider";
import { cn } from "@/lib/utils";

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const pageTransition = {
  type: "tween" as const,
  ease: [0.16, 1, 0.3, 1] as const,
  duration: 0.4,
};

export interface PageTransitionProps extends HTMLMotionProps<"div"> {
  variant?: "fade" | "slide" | "scale" | "clip";
  children: React.ReactNode;
  className?: string;
}

export function PageTransition({ variant = "fade", children, className, ...props }: PageTransitionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const variants = {
    fade: pageVariants,
    slide: {
      initial: { opacity: 0, x: -30 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: 30 },
    },
    scale: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 1.05 },
    },
    clip: {
      initial: { opacity: 0, clipPath: "inset(100% 0 0 0)" },
      animate: { opacity: 1, clipPath: "inset(0 0 0 0)" },
      exit: { opacity: 0, clipPath: "inset(0 100% 0 0)" },
    },
  };

  return (
    <motion.div
      variants={variants[variant]}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface AnimatePresenceProps {
  children: React.ReactNode;
  mode?: "wait" | "popLayout";
  initial?: boolean;
}

export function AnimatePresenceWrapper({ children, mode = "wait", initial = true }: AnimatePresenceProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={initial}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerContainerProps extends HTMLMotionProps<"div"> {
  staggerChildren?: number;
  delayChildren?: number;
}

export const StaggerContainer = motion.div;

export interface StaggerItemProps extends HTMLMotionProps<"div"> {
  index?: number;
}

export const StaggerItem = motion.div;

export const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

export const fadeInDown = {
  initial: { opacity: 0, y: -30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

export const fadeInLeft = {
  initial: { opacity: 0, x: -30 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

export const fadeInRight = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] as const },
};

export const clipReveal = {
  initial: { opacity: 0, clipPath: "inset(100% 0 0 0)" },
  animate: { opacity: 1, clipPath: "inset(0 0 0 0)" },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
};