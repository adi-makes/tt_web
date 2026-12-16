"use client";

import React from "react";

interface CollagePanel {
  id: string;
  src: string;
  alt: string;
}

/**
 * Individual replaceable images for each panel in the Team collage.
 * Swap any `src` path below to update that specific panel.
 */
const COLLAGE_PANELS: Record<string, CollagePanel> = {
  topLeft: {
    id: "top-left",
    src: "/assets/bg-kochi-hero.jpg",
    alt: "Team collage panel - top left",
  },
  bottomLeft: {
    id: "bottom-left",
    src: "/assets/bg-sms-campus.jpg",
    alt: "Team member - bottom left",
  },
  topCenterLeft: {
    id: "top-center-left",
    src: "/assets/bg-kochi-sunset.jpg",
    alt: "Team member - top center left",
  },
  bottomCenterLeft: {
    id: "bottom-center-left",
    src: "/assets/bg-footer.jpg",
    alt: "Team collage panel - bottom center left",
  },
  topCenterRight: {
    id: "top-center-right",
    src: "/assets/bg-kochi-hero.jpg",
    alt: "Team collage panel - top center right",
  },
  bottomCenterRightLeft: {
    id: "bottom-center-right-left",
    src: "/assets/bg-kochi-sunset.jpg",
    alt: "Team collage panel - bottom center right",
  },
  bottomCenterRightRight: {
    id: "bottom-center-right-right",
    src: "/assets/bg-sms-campus.jpg",
    alt: "Team member - bottom center right",
  },
  topRight: {
    id: "top-right",
    src: "/assets/bg-kochi-sunset.jpg",
    alt: "Team member - top right",
  },
  bottomRight: {
    id: "bottom-right",
    src: "/assets/bg-footer.jpg",
    alt: "Team collage panel - bottom right",
  },
};

function PanelImage({
  panel,
  className = "",
}: {
  panel: CollagePanel;
  className?: string;
}) {
  return (
    <div
      className={`group relative overflow-hidden border-2 border-[#090412] bg-[#160B28] ${className}`}
    >
      <img
        src={panel.src}
        alt={panel.alt}
        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        draggable={false}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090412]/40 via-transparent to-transparent"
      />
    </div>
  );
}

export function TeamSection() {
  return (
    <section
      id="team"
      className="relative z-10 w-full bg-[#0B0516] px-4 py-12 sm:px-8 sm:py-16"
    >
      <div className="relative mx-auto max-w-[1440px] overflow-hidden rounded-2xl border-4 border-[#090412] bg-[#090412] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        {/* Desktop GTA-style Bento Collage */}
        <div className="hidden h-[560px] grid-cols-12 gap-2.5 lg:grid xl:h-[640px]">
          {/* Column 1 */}
          <div className="col-span-2 flex flex-col gap-2.5">
            <PanelImage panel={COLLAGE_PANELS.topLeft} className="flex-[44]" />
            <PanelImage panel={COLLAGE_PANELS.bottomLeft} className="flex-[56]" />
          </div>

          {/* Column 2 */}
          <div className="col-span-4 flex flex-col gap-2.5">
            <PanelImage
              panel={COLLAGE_PANELS.topCenterLeft}
              className="flex-[58]"
            />
            <PanelImage
              panel={COLLAGE_PANELS.bottomCenterLeft}
              className="flex-[42]"
            />
          </div>

          {/* Column 3 */}
          <div className="col-span-4 flex flex-col gap-2.5">
            <PanelImage
              panel={COLLAGE_PANELS.topCenterRight}
              className="flex-[42]"
            />
            <div className="grid flex-[58] grid-cols-2 gap-2.5">
              <PanelImage panel={COLLAGE_PANELS.bottomCenterRightLeft} />
              <PanelImage panel={COLLAGE_PANELS.bottomCenterRightRight} />
            </div>
          </div>

          {/* Column 4 */}
          <div className="col-span-2 flex flex-col gap-2.5">
            <PanelImage panel={COLLAGE_PANELS.topRight} className="flex-[56]" />
            <PanelImage
              panel={COLLAGE_PANELS.bottomRight}
              className="flex-[44]"
            />
          </div>
        </div>

        {/* Mobile / Tablet Fallback Grid */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:hidden">
          {Object.values(COLLAGE_PANELS).map((panel) => (
            <PanelImage
              key={panel.id}
              panel={panel}
              className="aspect-[4/3]"
            />
          ))}
        </div>

        {/* Center GTA-Font Overlay */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4">
          <div className="relative flex flex-col items-center text-center select-none">
            <h2
              className="font-['Pricedown'] text-5xl leading-[0.9] tracking-wide text-white uppercase sm:text-6xl md:text-7xl lg:text-8xl"
              style={{
                WebkitTextStroke: "3px #090412",
                paintOrder: "stroke fill",
                filter:
                  "drop-shadow(0 6px 18px rgba(0,0,0,0.85)) drop-shadow(0 0 24px rgba(255,92,168,0.45))",
              }}
            >
              MEET THE
              <br />
              TEAM
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
