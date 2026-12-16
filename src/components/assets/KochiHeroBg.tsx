"use client";

import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface KochiHeroBgProps {
  parallax?: boolean;
  className?: string;
}

/**
 * Reusable Kochi Metro & Backwaters hero background asset.
 */
export function KochiHeroBg({
  parallax = true,
  className = "",
}: KochiHeroBgProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { damping: 35, stiffness: 120, mass: 1 });
  const smoothY = useSpring(mouseY, { damping: 35, stiffness: 120, mass: 1 });

  const translateX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const translateY = useTransform(smoothY, [-0.5, 0.5], [6, -6]);

  useEffect(() => {
    if (!parallax) return;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [parallax, mouseX, mouseY]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#140826] ${className}`}
      aria-hidden="true"
    >
      <motion.div
        style={parallax ? { x: translateX, y: translateY } : undefined}
        className="absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)]"
      >
        <img
          src="/assets/bg-kochi-hero.jpg"
          alt=""
          className="h-full w-full object-cover object-center select-none"
          draggable={false}
        />
      </motion.div>

      {/* Bottom & Left legibility gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(13, 5, 24, 0.88) 0%, rgba(13, 5, 24, 0.35) 32%, transparent 65%), linear-gradient(to right, rgba(13, 5, 24, 0.55) 0%, transparent 50%)",
        }}
      />
    </div>
  );
}
