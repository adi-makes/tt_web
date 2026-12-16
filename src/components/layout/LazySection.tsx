"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

interface LazySectionProps {
  children: React.ReactNode;
  /** Minimum height placeholder before the section mounts */
  minHeight?: string;
  /** Root margin for IntersectionObserver (kept for API compatibility) */
  rootMargin?: string;
  className?: string;
}

/**
 * Scroll-linked reveal wrapper for page sections using framer-motion's useScroll
 * and useTransform (clip-path + scale + opacity + y).
 */
export function LazySection({
  children,
  minHeight = "40vh",
  className = "",
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.3"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 20,
    restDelta: 0.001,
  });

  const opacity = useTransform(smoothProgress, [0, 1], [0.1, 1]);
  const scale = useTransform(smoothProgress, [0, 1], [0.94, 1]);
  const y = useTransform(smoothProgress, [0, 1], [48, 0]);
  const clipPath = useTransform(
    smoothProgress,
    [0, 1],
    ["inset(10% 0% 0% 0% round 16px)", "inset(0% 0% 0% 0% round 0px)"]
  );

  return (
    <div ref={ref} style={{ minHeight }} className={className}>
      {prefersReducedMotion ? (
        children
      ) : (
        <motion.div
          style={{
            opacity,
            scale,
            y,
            clipPath,
            willChange: "transform, opacity, clip-path",
          }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
