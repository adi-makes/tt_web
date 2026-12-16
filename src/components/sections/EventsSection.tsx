"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EventCard, type EventItem } from "@/components/ui/EventCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

const FEATURED_EVENTS: EventItem[] = [
  {
    id: "the-chief",
    title: "THE CHIEF",
    category: "BEST MANAGER",
    prize: "₹50,000",
    image: "/assets/bg-kochi-sunset.jpg",
    ctaLabel: "REGISTER NOW",
    ctaVariant: "primary",
  },
  {
    id: "boardroom-clash",
    title: "BOARDROOM CLASH",
    category: "BEST MANAGEMENT TEAM",
    prize: "₹40,000",
    image: "/assets/bg-sms-campus.jpg",
    ctaLabel: "VIEW DETAILS",
    ctaVariant: "secondary",
  },
  {
    id: "marketing-mayhem",
    title: "MARKETING MAYHEM",
    category: "MARKETING",
    prize: "₹25,000",
    image: "/assets/bg-kochi-hero.jpg",
    ctaLabel: "REGISTER NOW",
    ctaVariant: "primary",
  },
  {
    id: "finance-fracas",
    title: "FINANCE FRACAS",
    category: "FINANCE",
    prize: "₹25,000",
    image: "/assets/bg-kochi-sunset.jpg",
    ctaLabel: "REGISTER NOW",
    ctaVariant: "primary",
  },
];

export function EventsSection() {
  const [activeDot, setActiveDot] = useState(0);

  return (
    <section
      id="events"
      className="relative z-10 w-full bg-[#0D061A] px-6 py-16 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <SectionHeader
          title="THE ARENAS • FEATURED EVENTS"
          subtitle="CHOOSE YOUR COMPETITION • REGISTER TODAY"
          rightSlot={
            <>
              <button
                type="button"
                aria-label="Previous events"
                onClick={() =>
                  setActiveDot((p) => (p - 1 + 4) % 4)
                }
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next events"
                onClick={() => setActiveDot((p) => (p + 1) % 4)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_EVENTS.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        {/* Pagination Dots */}
        <div className="mt-8 flex justify-center gap-2">
          {[0, 1, 2, 3].map((dot) => (
            <button
              key={dot}
              type="button"
              aria-label={`Page ${dot + 1}`}
              onClick={() => setActiveDot(dot)}
              className={`h-2 rounded-full transition-all ${
                activeDot === dot
                  ? "w-6 bg-[#FF5CA8]"
                  : "w-2 bg-white/25 hover:bg-white/45"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
