"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Navbar } from "@/components/layout/Navbar";
import { LazySection } from "@/components/layout/LazySection";
import { HeroSection } from "@/components/sections/HeroSection";

const EventsSection = dynamic(() =>
  import("@/components/sections/EventsSection").then((m) => m.EventsSection)
);
const HighlightsSection = dynamic(() =>
  import("@/components/sections/HighlightsSection").then(
    (m) => m.HighlightsSection
  )
);
const VenueMapSection = dynamic(() =>
  import("@/components/sections/VenueMapSection").then((m) => m.VenueMapSection)
);
const TeamSection = dynamic(() =>
  import("@/components/sections/TeamSection").then((m) => m.TeamSection)
);
const Footer = dynamic(() =>
  import("@/components/layout/Footer").then((m) => m.Footer)
);

export function LandingShell() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  return (
    <div className="relative min-h-dvh w-full bg-[#140826] text-white">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loading-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50"
          >
            <LoadingScreen onComplete={() => setIsLoading(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: isLoading ? 0 : 1, scale: isLoading ? 1.04 : 1 }}
        transition={{
          duration: 4.2,
          delay: isLoading ? 0 : 2.0,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <Navbar activeHref="#home" />
        <main>
          <HeroSection />
          <LazySection minHeight="60vh">
            <EventsSection />
          </LazySection>
          <LazySection minHeight="50vh">
            <HighlightsSection />
          </LazySection>
          <LazySection minHeight="55vh">
            <VenueMapSection />
          </LazySection>
          <LazySection minHeight="50vh">
            <TeamSection />
          </LazySection>
        </main>
        <LazySection minHeight="20vh">
          <Footer />
        </LazySection>
      </motion.div>
    </div>
  );
}
