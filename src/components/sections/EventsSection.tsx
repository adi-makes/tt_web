"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CarouselEvent {
  id: string;
  day: string;
  dateNum: string;
  dateMonth: string;
  title: string;
  category: string;
  prize: string;
  image: string;
}

const CAROUSEL_EVENTS: CarouselEvent[] = [
  {
    id: "the-chief",
    day: "DAY 1",
    dateNum: "27",
    dateMonth: "MARCH",
    title: "THE CHIEF",
    category: "BEST MANAGER",
    prize: "₹50,000",
    image: "/assets/bg-kochi-sunset.jpg",
  },
  {
    id: "boardroom-clash",
    day: "DAY 1",
    dateNum: "27",
    dateMonth: "MARCH",
    title: "BOARDROOM CLASH",
    category: "BEST MANAGEMENT TEAM",
    prize: "₹40,000",
    image: "/assets/bg-sms-campus.jpg",
  },
  {
    id: "marketing-mayhem",
    day: "DAY 2",
    dateNum: "28",
    dateMonth: "MARCH",
    title: "MARKETING MAYHEM",
    category: "MARKETING",
    prize: "₹25,000",
    image: "/assets/bg-kochi-hero.jpg",
  },
  {
    id: "finance-fracas",
    day: "DAY 2",
    dateNum: "28",
    dateMonth: "MARCH",
    title: "FINANCE FRACAS",
    category: "FINANCE",
    prize: "₹25,000",
    image: "/assets/bg-footer.jpg",
  },
  {
    id: "hr-horizon",
    day: "DAY 3",
    dateNum: "29",
    dateMonth: "MARCH",
    title: "HR HORIZON",
    category: "HUMAN RESOURCES",
    prize: "₹25,000",
    image: "/assets/bg-kochi-sunset.jpg",
  },
  {
    id: "ops-odyssey",
    day: "DAY 3",
    dateNum: "29",
    dateMonth: "MARCH",
    title: "OPS ODYSSEY",
    category: "OPERATIONS",
    prize: "₹25,000",
    image: "/assets/bg-sms-campus.jpg",
  },
  {
    id: "startup-sprint",
    day: "DAY 3",
    dateNum: "29",
    dateMonth: "MARCH",
    title: "STARTUP SPRINT",
    category: "ENTREPRENEURSHIP",
    prize: "₹35,000",
    image: "/assets/bg-kochi-hero.jpg",
  },
];

function getCircularOffset(index: number, activeIndex: number, total: number) {
  let diff = index - activeIndex;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

function getSlotStyle(offset: number): React.CSSProperties {
  const abs = Math.abs(offset);
  if (abs > 2) {
    return {
      opacity: 0,
      pointerEvents: "none",
      transform: `translateX(${offset * 220}px) scale(0.45)`,
      zIndex: 0,
    };
  }

  const translateMap: Record<number, string> = {
    0: "0vw",
    1: "17vw",
    2: "29vw",
    3: "38.5vw",
  };
  const scaleMap: Record<number, number> = {
    0: 1.05,
    1: 0.88,
    2: 0.72,
    3: 0.58,
  };
  const rotateMap: Record<number, number> = {
    0: 0,
    1: 8,
    2: 16,
    3: 20,
  };
  const brightnessMap: Record<number, number> = {
    0: 1,
    1: 0.7,
    2: 0.45,
    3: 0.35,
  };
  const zMap: Record<number, number> = {
    0: 10,
    1: 9,
    2: 8,
    3: 7,
  };

  const sign = offset < 0 ? -1 : 1;
  const tx = offset === 0 ? "0vw" : `${offset < 0 ? "-" : ""}${translateMap[abs]}`;
  const ry = sign * rotateMap[abs];

  return {
    transform: `translateX(${tx}) scale(${scaleMap[abs]}) rotateY(${ry}deg)`,
    filter: `brightness(${brightnessMap[abs]})`,
    opacity: 1,
    zIndex: zMap[abs],
    transition: "0.6s cubic-bezier(0.22, 0.61, 0.36, 1)",
  };
}

function PosterCard({
  event,
  isActive,
  isReflection = false,
}: {
  event: CarouselEvent;
  isActive: boolean;
  isReflection?: boolean;
}) {
  return (
    <div
      className={`relative h-[340px] w-[220px] overflow-hidden rounded-lg border sm:h-[390px] sm:w-[256px] ${
        isActive && !isReflection
          ? "border-[#FF5CA8]/80 shadow-[0_0_40px_rgba(255,92,168,0.35)]"
          : "border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.75)]"
      } bg-[#160B28]`}
    >
      <img
        src={event.image}
        alt={isReflection ? "" : event.title}
        aria-hidden={isReflection}
        className="h-full w-full object-cover object-center select-none"
        draggable={false}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D061A]/80 via-[#1C0B2E]/25 to-[#0D061A]/90"
      />

      {/* Top Day & Title */}
      <div className="absolute inset-x-0 top-0 p-4 text-center">
        <p className="text-[11px] font-bold tracking-[0.2em] text-[#7DD3FC] uppercase">
          {event.day}
        </p>
        <h3 className="mt-1 font-[family-name:var(--font-anton)] text-2xl leading-none tracking-wide text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:text-3xl">
          {event.title}
        </h3>
      </div>

      {/* Bottom-Left Vertical Date + Prize */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
        <div className="flex items-end gap-1.5 leading-none">
          <span className="font-[family-name:var(--font-anton)] text-3xl text-white">
            {event.dateNum}
          </span>
          <span
            className="font-[family-name:var(--font-anton)] text-xs tracking-widest text-[#FF5CA8] uppercase"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {event.dateMonth}
          </span>
        </div>
        <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[11px] font-bold tracking-wider text-white/90 backdrop-blur-sm">
          {event.prize}
        </span>
      </div>
    </div>
  );
}

export function EventsSection() {
  const [activeIndex, setActiveIndex] = useState(3);
  const total = CAROUSEL_EVENTS.length;
  const activeEvent = CAROUSEL_EVENTS[activeIndex];

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <section
      id="events"
      className="relative z-10 w-full overflow-hidden bg-[#0D061A] px-4 py-16 sm:px-8 sm:py-20"
    >
      <svg className="pointer-events-none fixed top-0 left-0 h-0 w-0 invisible">
        <filter id="water-ripple">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.01 0.05"
            numOctaves={2}
            seed={1}
          >
            <animate
              attributeName="baseFrequency"
              dur="8s"
              values="0.01 0.05;0.01 0.07;0.01 0.05"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={15} />
        </filter>
      </svg>

      <div className="mx-auto max-w-[1440px]">
        {/* 3D Coverflow Stage */}
        <div className="relative flex items-center justify-center">
          {/* Left Arrow */}
          <button
            type="button"
            aria-label="Previous event"
            onClick={handlePrev}
            className="absolute left-2 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 backdrop-blur-sm transition-colors hover:border-[#FF5CA8]/60 hover:text-white sm:left-4"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* Perspective Container */}
          <div
            className="relative flex h-[370px] w-full items-center justify-center sm:h-[420px]"
            style={{ perspective: "1200px" }}
          >
            {CAROUSEL_EVENTS.map((event, idx) => {
              const offset = getCircularOffset(idx, activeIndex, total);
              const style = getSlotStyle(offset);
              const isActive = offset === 0;

              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select ${event.title}`}
                  style={style}
                  className="absolute cursor-pointer transition-all duration-500 ease-out focus:outline-none"
                >
                  <PosterCard event={event} isActive={isActive} />
                </button>
              );
            })}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            aria-label="Next event"
            onClick={handleNext}
            className="absolute right-2 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 backdrop-blur-sm transition-colors hover:border-[#FF5CA8]/60 hover:text-white sm:right-4"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        {/* Mirrored Floor Reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mt-2 flex h-[120px] w-full items-start justify-center overflow-hidden opacity-28 sm:h-[150px]"
          style={{
            perspective: "1200px",
            filter: "url(#water-ripple) blur(2px)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, transparent 72%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, transparent 72%)",
          }}
        >
          {CAROUSEL_EVENTS.map((event, idx) => {
            const offset = getCircularOffset(idx, activeIndex, total);
            const style = getSlotStyle(offset);

            return (
              <div
                key={`reflection-${event.id}`}
                style={{
                  ...style,
                  transform: `${style.transform} scaleY(-1)`,
                  transformOrigin: "top center",
                }}
                className="absolute transition-all duration-500 ease-out"
              >
                <PosterCard
                  event={event}
                  isActive={offset === 0}
                  isReflection
                />
              </div>
            );
          })}
        </div>

        {/* Bottom Day Pills, Active Event Info & CTA */}
        <div className="relative z-30 -mt-12 flex flex-col items-center text-center sm:-mt-16">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {["DAY 1", "DAY 2", "DAY 3"].map((day) => {
              const isDayActive = activeEvent.day === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    const targetIdx = CAROUSEL_EVENTS.findIndex(
                      (e) => e.day === day
                    );
                    if (targetIdx !== -1) setActiveIndex(targetIdx);
                  }}
                  className={`cursor-pointer rounded-full border px-4 py-1 text-xs font-bold tracking-widest uppercase transition-all ${
                    isDayActive
                      ? "border-[#FF5CA8] bg-gradient-to-r from-[#FF5CA8] to-[#A855F7] text-white shadow-[0_0_18px_rgba(255,92,168,0.45)]"
                      : "border-white/20 bg-white/5 text-white/70 hover:border-white/40 hover:text-white"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <p className="mt-3 font-[family-name:var(--font-anton)] text-lg tracking-wider text-white/90 uppercase sm:text-xl">
            {activeEvent.title}{" "}
            <span className="text-[#7DD3FC]">• {activeEvent.category}</span>
          </p>

          <a
            href="#register"
            className="mt-4 inline-flex items-center justify-center rounded-full border border-white/30 bg-white/5 px-7 py-2.5 text-xs font-bold tracking-[0.18em] text-white uppercase backdrop-blur-sm transition-all hover:border-[#FF5CA8] hover:bg-[#FF5CA8]/20 hover:shadow-[0_0_24px_rgba(255,92,168,0.4)]"
          >
            GRAB YOUR PASSES NOW
          </a>
        </div>
      </div>
    </section>
  );
}
