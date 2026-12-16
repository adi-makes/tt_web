"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface LazySectionProps {
  children: React.ReactNode;
  /** Minimum height placeholder before the section mounts */
  minHeight?: string;
  /** Root margin for IntersectionObserver to preload slightly before entering view */
  rootMargin?: string;
  className?: string;
}

/**
 * Defers mounting of below-the-fold sections until the user scrolls near them,
 * then reveals them with a smooth fade-in.
 */
export function LazySection({
  children,
  minHeight = "40vh",
  rootMargin = "0px 0px -60px 0px",
  className = "",
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasEntered) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEntered, rootMargin]);

  return (
    <div
      ref={ref}
      style={!hasEntered ? { minHeight } : undefined}
      className={className}
    >
      {hasEntered ? (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      ) : null}
    </div>
  );
}
