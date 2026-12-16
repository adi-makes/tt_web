import React from "react";

interface PillBadgeProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable frosted-glass pill badge for metadata highlights.
 */
export function PillBadge({ children, className = "" }: PillBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#160B29]/70 px-4 py-2.5 text-xs font-medium tracking-[0.1em] text-white/85 uppercase backdrop-blur-md ${className}`}
    >
      {children}
    </span>
  );
}
