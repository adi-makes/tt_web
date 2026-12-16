import React from "react";
import { Trophy, Sparkles, Users, Briefcase } from "lucide-react";
import { PillBadge } from "@/components/ui";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function HighlightsSection() {
  return (
    <section
      id="highlights"
      className="relative z-10 w-full bg-[#0B0516] px-6 py-16 sm:px-10 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <SectionHeader
          title="FEST HIGHLIGHTS • AT A GLANCE"
          rightSlot={<PillBadge>41 YEARS OF EXCELLENCE</PillBadge>}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: 41 Years of Legacy */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#FF5CA8]/40 bg-[#160B29]/90 p-6 lg:col-span-6">
            <div className="relative z-10">
              <h3 className="font-[family-name:var(--font-anton)] text-2xl tracking-[0.03em] text-[#E5B8FF] uppercase sm:text-3xl">
                41 YEARS OF LEGACY
              </h3>
              <p className="mt-1 text-xs font-bold tracking-[0.14em] text-white/80 uppercase">
                ESTD. 1971
              </p>
              <p className="mt-2 max-w-md text-sm text-white/70">
                Historic timeline, university heritage, and four decades of
                management excellence at CUSAT.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="aspect-[16/10] overflow-hidden rounded-xl border border-white/10">
                <img
                  src="/assets/bg-kochi-sunset.jpg"
                  alt="SMS CUSAT Campus"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="aspect-[16/10] overflow-hidden rounded-xl border border-white/10">
                <img
                  src="/assets/bg-kochi-hero.jpg"
                  alt="Kochi Backwaters"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right Top: Cash Pool */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-6">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#FBBF24]/50 bg-gradient-to-br from-[#231618]/90 via-[#190D29]/95 to-[#160B29] p-6 shadow-[0_0_30px_rgba(251,191,36,0.12)]">
              <div>
                <p className="font-[family-name:var(--font-anton)] text-3xl tracking-[0.02em] text-[#FBBF24] sm:text-4xl">
                  &#8377;3,00,000+
                </p>
                <p className="mt-1 text-xs font-bold tracking-[0.14em] text-white uppercase">
                  TOTAL CASH POOL
                </p>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-white/70">
                  Grand cash rewards, trophies, and recognition for top
                  performers across all arenas.
                </p>
              </div>
              <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 sm:flex">
                <Trophy className="h-10 w-10 text-[#FBBF24]" />
              </div>
            </div>

            {/* Right Bottom: 2x2 Mini Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#FF5CA8]/35 bg-[#160B29]/90 p-5">
                <Sparkles className="h-6 w-6 text-[#FF5CA8]" />
                <h4 className="mt-3 font-[family-name:var(--font-anton)] text-xl tracking-[0.03em] text-white uppercase">
                  PRO SHOW &amp; CULTURAL NIGHT
                </h4>
                <p className="mt-1 text-xs text-white/65">
                  Live band, DJ &amp; star-studded evening
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-[#160B29]/90 p-5">
                <Briefcase className="h-6 w-6 text-[#7DD3FC]" />
                <h4 className="mt-3 font-[family-name:var(--font-anton)] text-xl tracking-[0.03em] text-white uppercase">
                  20+ EVENTS
                </h4>
                <p className="mt-1 text-xs text-white/65">
                  Management, corporate battles, gaming &amp; cultural
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Row: 1,500+ Delegates & 50+ Corporate Partners */}
          <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#160B29]/90 p-6 lg:col-span-6">
            <div>
              <p className="font-[family-name:var(--font-anton)] text-3xl text-white">
                1,500+
              </p>
              <p className="mt-1 text-xs font-bold tracking-[0.14em] text-white/80 uppercase">
                DELEGATES
              </p>
              <p className="mt-1 text-xs text-white/65">
                Pan-India participation from top B-schools
              </p>
            </div>
            <Users className="h-9 w-9 text-[#E5B8FF]/70" />
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#160B29]/90 p-6 lg:col-span-6">
            <div>
              <p className="font-[family-name:var(--font-anton)] text-3xl text-white">
                50+
              </p>
              <p className="mt-1 text-xs font-bold tracking-[0.14em] text-white/80 uppercase">
                CORPORATE PARTNERS
              </p>
              <p className="mt-1 text-xs text-white/65">
                Elite jury, industry network &amp; placement connects
              </p>
            </div>
            <Briefcase className="h-9 w-9 text-[#F7A74B]/70" />
          </div>
        </div>
      </div>
    </section>
  );
}
