"use client";

import React from "react";
import { ChevronDown, Play } from "lucide-react";
import { KochiHeroBg } from "@/components/assets/KochiHeroBg";
import { Button, PillBadge, SocialLinks } from "@/components/ui";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative flex min-h-dvh w-full flex-col justify-end overflow-hidden px-6 pt-28 pb-8 sm:px-10 lg:px-14"
    >
      <KochiHeroBg parallax={false} />

      {/* Main Bottom Content Grid */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-8 lg:flex-row lg:items-end">
        {/* Bottom-Left: Title, Script Accent & CTAs */}
        <div className="flex max-w-2xl flex-col items-start">
          <div className="relative flex flex-col items-start">
            <h1 className="relative z-0 font-[family-name:var(--font-anton)] text-[clamp(3.25rem,6.8vw,6rem)] leading-[0.9] tracking-[0.02em] text-white uppercase drop-shadow-[0_6px_24px_rgba(10,4,22,0.85)]">
              TALENTIME 41
            </h1>
            <p
              className="relative z-10 -mt-3 ml-2 -rotate-4 font-[family-name:var(--font-yellowtail)] text-[clamp(2rem,3.8vw,3.4rem)] leading-none text-[#FF5CA8] sm:-mt-5"
              style={{
                textShadow:
                  "0 2px 12px rgba(255, 75, 180, 0.55), 0 4px 14px rgba(13, 4, 23, 0.9)",
              }}
            >
              Management Fest
            </p>
          </div>

          <p className="mt-3 font-[family-name:var(--font-montserrat)] text-[clamp(1.15rem,2vw,1.75rem)] font-extrabold tracking-[0.12em] text-white uppercase drop-shadow-[0_4px_12px_rgba(10,4,22,0.8)]">
            SMS CUSAT
          </p>

          <p className="mt-1.5 max-w-[65ch] font-[family-name:var(--font-montserrat)] text-xs font-semibold tracking-[0.12em] text-white/80 uppercase sm:text-sm">
            INDIA&apos;S PREMIER NATIONAL MANAGEMENT FESTIVAL &bull; 41ST EDITION
          </p>

          {/* Action Row */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href="#events">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<Play className="h-3.5 w-3.5 fill-current" />}
              >
                EXPLORE EVENTS
              </Button>
            </a>
            <a href="#highlights">
              <Button variant="secondary" size="lg">
                VIEW HIGHLIGHTS
              </Button>
            </a>
            <PillBadge>15+ EVENTS &bull; &#8377;3L+ CASH PRIZES</PillBadge>
          </div>
        </div>

        {/* Bottom-Right: Edition Card & Socials */}
        <div className="flex flex-col items-start gap-3 lg:items-end">
          <div className="rounded-2xl border border-white/15 bg-[#160B29]/80 px-5 py-3.5 text-left shadow-[0_12px_32px_rgba(10,4,22,0.65)] backdrop-blur-xl lg:text-right">
            <p className="text-sm font-bold tracking-[0.1em] text-white uppercase sm:text-base">
              41<sup className="text-[10px]">ST</sup> EDITION &bull; FEBRUARY 2026
            </p>
            <p className="mt-0.5 text-xs font-medium tracking-[0.14em] text-white/75 uppercase">
              COCHIN, KERALA &bull; FEB 12-14
            </p>
          </div>

          <SocialLinks />
        </div>
      </div>

      {/* Bottom-Center: Flush Frosted Tab */}
      <div className="relative z-10 -mb-8 mt-10 flex justify-center">
        <a
          href="#events"
          className="inline-flex items-center gap-2 rounded-t-2xl border-x border-t border-white/15 bg-[#160B29]/80 px-7 py-2.5 font-[family-name:var(--font-montserrat)] text-[11px] font-semibold tracking-[0.18em] text-white/80 uppercase backdrop-blur-md transition-colors hover:bg-[#1E0F36]/90 hover:text-white"
        >
          <span>SCROLL TO EXPLORE</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
