"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronDown, Play } from "lucide-react";
import { KochiHeroBg } from "@/components/assets/KochiHeroBg";
import { Button, PillBadge, SocialLinks, StarRating } from "@/components/ui";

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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex max-w-2xl flex-col items-start"
        >
          <p className="mb-1.5 font-[family-name:var(--font-montserrat)] text-[11px] font-bold tracking-[0.18em] text-white/80 uppercase sm:text-xs">
            SCHOOL OF MANAGEMENT STUDIES &bull; CUSAT PRESENTS
          </p>

          <div className="relative flex flex-col items-start">
            <h1 className="relative z-0 font-[family-name:var(--font-anton)] text-[clamp(3.6rem,7.6vw,6.75rem)] leading-[0.9] tracking-[0.02em] text-white uppercase drop-shadow-[0_6px_24px_rgba(10,4,22,0.85)]">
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

          <p className="mt-2 font-[family-name:var(--font-montserrat)] text-[clamp(1.15rem,2vw,1.75rem)] font-extrabold tracking-[0.12em] text-white uppercase drop-shadow-[0_4px_12px_rgba(10,4,22,0.8)]">
            SMS CUSAT
          </p>

          <p className="mt-2 font-[family-name:var(--font-montserrat)] text-xs font-semibold tracking-[0.12em] text-white/75 uppercase sm:text-sm">
            INDIA&apos;S PREMIER NATIONAL MANAGEMENT FESTIVAL &bull; 41ST EDITION
          </p>

          {/* Action Row */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              rightIcon={<Play className="h-3.5 w-3.5 fill-current" />}
            >
              EXPLORE EVENTS
            </Button>
            <Button variant="secondary" size="lg">
              VIEW SCHEDULE
            </Button>
            <PillBadge>15+ EVENTS &bull; &#8377;3L+ CASH PRIZES</PillBadge>
          </div>
        </motion.div>

        {/* Bottom-Right: Edition Card & Socials */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start gap-3 lg:items-end"
        >
          <StarRating count={5} />

          <div className="rounded-2xl border border-white/15 bg-[#160B29]/75 px-5 py-3.5 text-left backdrop-blur-xl lg:text-right">
            <p className="text-sm font-bold tracking-[0.1em] text-white uppercase sm:text-base">
              41<sup className="text-[10px]">ST</sup> EDITION &bull; FEBRUARY 2026
            </p>
            <p className="mt-0.5 text-xs font-medium tracking-[0.14em] text-white/70 uppercase">
              COCHIN, KERALA &bull; FEB 12-14
            </p>
          </div>

          <SocialLinks />
        </motion.div>
      </div>

      {/* Bottom-Center: Flush Frosted Tab */}
      <div className="relative z-10 mt-10 flex justify-center -mb-8">
        <a
          href="#about"
          className="inline-flex items-center gap-2 rounded-t-2xl border-x border-t border-white/15 bg-[#160B29]/80 px-7 py-2.5 font-[family-name:var(--font-montserrat)] text-[11px] font-semibold tracking-[0.18em] text-white/75 uppercase backdrop-blur-md transition-colors hover:bg-[#1E0F36]/90 hover:text-white"
        >
          <span>SCROLL TO EXPLORE</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
