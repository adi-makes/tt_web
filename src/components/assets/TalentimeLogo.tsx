"use client";

import React from "react";
import { motion } from "framer-motion";

interface TalentimeLogoProps {
  className?: string;
  animate?: boolean;
}

/**
 * Reusable Talentime 41 (SMS CUSAT) emblem asset.
 * Renders `/assets/talentime-41-logo.svg` at infinite vector sharpness.
 */
export function TalentimeLogo({
  className = "w-[min(42vw,520px)] h-auto",
  animate = true,
}: TalentimeLogoProps) {
  if (!animate) {
    return (
      <img
        src="/assets/talentime-41-logo.png"
        alt="Talentime 41 — SMS CUSAT"
        className={`select-none ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex items-center justify-center"
    >
      <img
        src="/assets/talentime-41-logo.png"
        alt="Talentime 41 — SMS CUSAT"
        className={`select-none ${className}`}
        draggable={false}
      />
    </motion.div>
  );
}
