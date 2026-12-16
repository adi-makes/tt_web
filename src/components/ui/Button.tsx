"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-[#6D4AFF] via-[#A93AFF] to-[#E83E9C] text-white border border-white/25 shadow-[0_0_24px_rgba(224,62,158,0.45)] hover:shadow-[0_0_32px_rgba(224,62,158,0.7)]",
  secondary:
    "bg-[#160B29]/75 text-white border border-white/25 backdrop-blur-md hover:bg-[#23123F]/85 hover:border-white/40",
  ghost:
    "bg-transparent text-white/85 hover:text-white hover:bg-white/10 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-xs tracking-[0.12em] rounded-lg",
  md: "px-5 py-2.5 text-xs sm:text-sm tracking-[0.1em] rounded-xl",
  lg: "px-6 py-3 text-sm tracking-[0.12em] rounded-xl",
};

/**
 * Reusable action button with primary neon-gradient, secondary frosted-glass,
 * and ghost variants.
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-semibold uppercase transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E83E9C] disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </motion.button>
  );
}
