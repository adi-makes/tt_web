"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { KochiSunsetBg, TalentimeLogo } from "./assets";

const STATUS_STAGES = [
  { threshold: 0, label: "ESTABLISHING CONNECTION..." },
  { threshold: 30, label: "LOADING KOCHI ASSETS..." },
  { threshold: 60, label: "CALIBRATING STAGE TELEMETRY..." },
  { threshold: 85, label: "PREPARING TALENTIME 41..." },
  { threshold: 100, label: "WELCOME TO SMS CUSAT" },
];

interface LoadingScreenProps {
  onComplete?: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const step = prev < 35 ? 2.5 : prev < 75 ? 2 : 1.5;
        return Math.min(100, +(prev + step).toFixed(1));
      });
    }, 45);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100 && onComplete) {
      const timer = setTimeout(onComplete, 350);
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  const roundedProgress = Math.round(progress);
  const currentStatus =
    [...STATUS_STAGES]
      .reverse()
      .find((stage) => roundedProgress >= stage.threshold)?.label ??
    STATUS_STAGES[0].label;

  return (
    <main className="relative flex h-dvh w-screen flex-col items-center justify-between overflow-hidden px-6 py-6 sm:px-10 sm:py-8">
      {/* Reusable Kochi Sunset Background Asset */}
      <KochiSunsetBg parallax={false} />

      {/* Top Spacer for vertical optical balance */}
      <div className="h-4 shrink-0" aria-hidden="true" />

      {/* Center Stage: Logo + Loading Progress */}
      <section className="relative z-10 flex w-full max-w-3xl flex-col items-center justify-center gap-6 sm:gap-8">
        {/* Reusable Talentime 41 Emblem Asset */}
        <TalentimeLogo className="h-auto w-[clamp(260px,34vw,520px)] drop-shadow-[0_18px_40px_rgba(13,4,23,0.75)]" />

        {/* Loading Heading + Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full max-w-[clamp(280px,32vw,460px)] flex-col items-center gap-3"
        >
          <img
            src="/assets/loading-text.png"
            alt="Loading"
            className="h-auto w-[clamp(140px,14vw,210px)] select-none drop-shadow-[0_4px_14px_rgba(13,4,23,0.85)]"
            draggable={false}
          />

          {/* Pill Progress Track */}
          <div
            role="progressbar"
            aria-valuenow={roundedProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Loading progress"
            className="relative h-4 w-full overflow-hidden rounded-full border border-[#F7A74B]/45 bg-[#160829]/85 p-[2px] shadow-[0_6px_20px_rgba(13,4,23,0.75)] backdrop-blur-sm"
          >
            <motion.div
              className="relative h-full rounded-full"
              style={{
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, #9C36B5 0%, #E05297 55%, #FF8C61 100%)",
                boxShadow: "0 0 14px rgba(224, 82, 151, 0.7)",
              }}
              transition={{ ease: "linear", duration: 0.05 }}
            >
              {/* Animated Diagonal Stripes Overlay */}
              <motion.div
                className="absolute inset-0 rounded-full opacity-35"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { backgroundPosition: ["0px 0px", "24px 0px"] }
                }
                transition={{
                  repeat: Infinity,
                  duration: 0.9,
                  ease: "linear",
                }}
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 6px, transparent 6px, transparent 12px)",
                }}
              />
            </motion.div>
          </div>

          {/* Percentage & Status */}
          <div className="flex min-h-[1.75rem] items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentStatus}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="font-['Pricedown',sans-serif] text-center text-[clamp(0.85rem,1.05vw,1.05rem)] tracking-[0.1em] text-white/90 uppercase tabular-nums drop-shadow-[0_2px_6px_rgba(13,4,23,0.95)]"
              >
                {roundedProgress}% &bull; {currentStatus}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>
      </section>

      {/* Bottom Institution Footer */}
      <footer className="relative z-10 w-full text-center">
        <p className="font-['Pricedown',sans-serif] text-[clamp(0.75rem,0.9vw,0.95rem)] tracking-[0.14em] text-white/75 uppercase drop-shadow-[0_2px_6px_rgba(13,4,23,0.95)]">
          SCHOOL OF MANAGEMENT STUDIES &bull; COCHIN UNIVERSITY OF SCIENCE AND
          TECHNOLOGY &bull; ESTD. 1971
        </p>
      </footer>
    </main>
  );
}
