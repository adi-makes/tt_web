"use client";

import React, { useState } from "react";
import { ArrowRight, Calendar, MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui";
import { SectionHeader } from "@/components/ui/SectionHeader";

const VENUE_PINS = [
  {
    id: "auditorium",
    label: "SMS MAIN AUDITORIUM",
    detail: "Best Manager & Flagship Finals",
    top: "28%",
    left: "36%",
  },
  {
    id: "seminar",
    label: "SEMINAR COMPLEX",
    detail: "Finance & HR Arenas",
    top: "22%",
    left: "54%",
  },
  {
    id: "amphitheatre",
    label: "AMPHITHEATRE",
    detail: "Pro Show & Cultural Night",
    top: "42%",
    left: "64%",
  },
  {
    id: "foodcourt",
    label: "FOOD COURT ALLEY",
    detail: "Refreshments & Stalls",
    top: "56%",
    left: "52%",
  },
];

export function VenueMapSection() {
  const [activePin, setActivePin] = useState(VENUE_PINS[0]);

  return (
    <section
      id="venue"
      className="relative z-10 w-full bg-[#0D061A] px-6 py-16 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <SectionHeader
          title="FIND YOUR EVENTS • INTERACTIVE VENUE MAP"
          subtitle="NAVIGATE CUSAT CAMPUS • KOCHI, KERALA"
        />

        <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#160B29] shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Interactive Map Canvas */}
            <div className="relative min-h-[340px] sm:min-h-[420px] lg:col-span-8">
              <img
                src="/assets/bg-campus-map.jpg"
                alt="CUSAT Campus Map"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-[#140826]/20" />

              {VENUE_PINS.map((pin) => {
                const isSelected = activePin.id === pin.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setActivePin(pin)}
                    style={{ top: pin.top, left: pin.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl border px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase shadow-lg backdrop-blur-md transition-all ${
                      isSelected
                        ? "scale-105 border-[#FF5CA8] bg-[#160B29]/95 text-white shadow-[0_0_20px_rgba(255,92,168,0.5)]"
                        : "border-white/25 bg-[#160B29]/80 text-white/85 hover:border-white/50"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#FF5CA8]" />
                      {pin.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Info Panel */}
            <div className="flex flex-col justify-between border-t border-white/15 bg-[#160B29]/95 p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
              <div>
                <h3 className="text-lg font-bold text-white">
                  CUSAT Campus &amp; School of Management Studies (SMS)
                </h3>
                <p className="mt-1 text-xs text-white/65">
                  University Road, South Kalamassery, Kochi, Kerala
                </p>

                <div className="mt-5 space-y-4 text-xs">
                  <div className="flex items-start gap-3">
                    <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5CA8]" />
                    <div>
                      <p className="font-bold text-white">Selected Arena</p>
                      <p className="text-white/70">
                        {activePin.label} &mdash; {activePin.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7DD3FC]" />
                    <div>
                      <p className="font-bold text-white">GPS Coordinates</p>
                      <p className="text-white/70">10.0439&deg; N, 76.3283&deg; E</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                    <div>
                      <p className="font-bold text-white">Event Dates</p>
                      <p className="text-white/70">February 12&ndash;14, 2026</p>
                    </div>
                  </div>
                </div>
              </div>

              <a
                href="https://maps.google.com/?q=School+of+Management+Studies+CUSAT+Kochi"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 block"
              >
                <Button
                  variant="primary"
                  size="md"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  className="w-full"
                >
                  OPEN GOOGLE MAPS
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
