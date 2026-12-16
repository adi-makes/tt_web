"use client";

import React, { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

const DEFAULT_LOADING_BACKGROUNDS = [
  "/assets/bg-kochi-sunset.jpg",
  "/assets/bg-sms-campus.jpg",
  "/assets/bg-cochin-airport.jpg",
  "/assets/bg-cochin-shipyard.jpg",
  "/assets/bg-sms-building.jpg",
];

interface KochiSunsetBgProps {
  /** Pool of background image paths; one is shown per load */
  images?: string[];
  /** Enable subtle mouse-driven parallax depth on desktop */
  parallax?: boolean;
  /** Additional classes for the container */
  className?: string;
}

/**
 * Reusable Loading Screen background asset.
 * Supports a set of ultra-high-quality images and displays one per load
 * with optional subtle parallax and atmospheric vignette.
 */
export function KochiSunsetBg({
  images = DEFAULT_LOADING_BACKGROUNDS,
  parallax = true,
  className = "",
}: KochiSunsetBgProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    setActiveIndex(Math.floor(Math.random() * images.length));

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 1200);

    return () => clearInterval(timer);
  }, [images]);

  const selectedSrc = images[activeIndex] ?? images[0];

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 35, stiffness: 120, mass: 1 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const translateX = useTransform(smoothX, [-0.5, 0.5], [12, -12]);
  const translateY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  useEffect(() => {
    if (!parallax) return;

    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [parallax, mouseX, mouseY]);

  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden bg-[#140826] ${className}`}
      aria-hidden="true"
    >
      <motion.div
        style={parallax ? { x: translateX, y: translateY } : undefined}
        className="absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)]"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={selectedSrc}
            src={selectedSrc}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full object-cover object-center select-none"
            draggable={false}
          />
        </AnimatePresence>
      </motion.div>

      {/* Subtle atmospheric vignette for crisp foreground contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 35%, rgba(13, 4, 23, 0.55) 100%), linear-gradient(to top, rgba(13, 4, 23, 0.85) 0%, transparent 28%)",
        }}
      />
    </div>
  );
}
