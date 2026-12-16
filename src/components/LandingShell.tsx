"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { EventsSection } from "@/components/sections/EventsSection";
import { HighlightsSection } from "@/components/sections/HighlightsSection";
import { VenueMapSection } from "@/components/sections/VenueMapSection";
import { TeamSection } from "@/components/sections/TeamSection";

export function LandingShell() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="relative min-h-dvh w-full bg-[#140826] text-white">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loading-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50"
          >
            <LoadingScreen onComplete={() => setIsLoading(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoading ? 0 : 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <Navbar activeHref="#home" />
        <main>
          <HeroSection />
          <EventsSection />
          <HighlightsSection />
          <VenueMapSection />
          <TeamSection />
        </main>
        <Footer />
      </motion.div>
    </div>
  );
}
