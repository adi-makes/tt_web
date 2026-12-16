"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "./Button";

export interface EventItem {
  id: string;
  title: string;
  category: string;
  prize: string;
  image: string;
  ctaLabel?: string;
  ctaVariant?: "primary" | "secondary";
}

interface EventCardProps {
  event: EventItem;
  onAction?: (event: EventItem) => void;
}

export function EventCard({ event, onAction }: EventCardProps) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#160B29]/80 p-3.5 shadow-[0_12px_32px_rgba(8,3,18,0.6)] backdrop-blur-md transition-colors hover:border-[#FF5CA8]/50"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#22123B]">
        <img
          src={event.image}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          <h3 className="font-[family-name:var(--font-anton)] text-xl tracking-[0.03em] text-white uppercase">
            {event.title}
          </h3>
          <p className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">
            {event.category}
          </p>

          <div className="mt-3 inline-block rounded-lg border border-[#FF5CA8]/40 bg-[#FF5CA8]/10 px-2.5 py-1 text-[11px] font-bold tracking-[0.1em] text-[#FF8DC7] uppercase">
            PRIZE: {event.prize}
          </div>
        </div>

        <Button
          variant={event.ctaVariant ?? "primary"}
          size="sm"
          onClick={() => onAction?.(event)}
          className="mt-4 w-full"
        >
          {event.ctaLabel ?? "REGISTER NOW"}
        </Button>
      </div>
    </motion.article>
  );
}
