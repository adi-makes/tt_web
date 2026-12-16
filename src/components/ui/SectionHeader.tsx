import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

/**
 * Reusable section header with Anton display title, Montserrat subtitle,
 * and optional right-side controls (arrows, badges).
 */
export function SectionHeader({
  title,
  subtitle,
  rightSlot,
  className = "",
}: SectionHeaderProps) {
  return (
    <div
      className={`mb-8 flex flex-wrap items-end justify-between gap-4 ${className}`}
    >
      <div>
        <h2 className="font-[family-name:var(--font-anton)] text-3xl tracking-[0.03em] text-white uppercase sm:text-4xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 font-[family-name:var(--font-montserrat)] text-xs font-semibold tracking-[0.16em] text-white/60 uppercase">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
