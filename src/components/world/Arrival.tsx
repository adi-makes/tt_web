"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import campus from "@/data/campus.json";
const paths = [0, 6, 12, 21, 32, 45].map((index) =>
  campus.roads[index].points
    .map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`)
    .join(" "),
);
export function Arrival({ onComplete }: { onComplete: () => void }) {
  const reduced = useReducedMotion(),
    root = useRef<HTMLDivElement>(null),
    status = useRef<HTMLDivElement>(null),
    number = useRef<HTMLSpanElement>(null),
    bar = useRef<HTMLElement>(null);
  useEffect(() => {
    let alive = true,
      loaded = 0,
      last = -1;
    if (reduced) {
      queueMicrotask(onComplete);
      return;
    }
    root.current?.focus({ preventScroll: true });
    const started = performance.now(),
      hero = document.querySelector<HTMLImageElement>(".key-art img");
    [hero?.decode() ?? Promise.resolve(), document.fonts.ready].forEach(
      (task) =>
        Promise.resolve(task)
          .catch(() => undefined)
          .then(() => {
            loaded++;
          }),
    );
    const timer = setInterval(() => {
      if (!alive) return;
      const elapsed = performance.now() - started;
      const value = Math.min(
        loaded === 2 || elapsed > 7000 ? 100 : 92,
        Math.round(elapsed / 34),
      );
      if (value !== last) {
        last = value;
        if (number.current)
          number.current.textContent = `${String(value).padStart(2, "0")}%`;
        if (bar.current) bar.current.style.transform = `scaleX(${value / 100})`;
        status.current?.setAttribute("aria-valuenow", String(value));
      }
      if (value === 100) {
        clearInterval(timer);
        onComplete();
      }
    }, 80);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [onComplete, reduced]);
  return (
    <motion.div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Loading TALENTIME"
      className="arrival-loader"
      exit={{
        y: "-100%",
        transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] },
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onComplete();
        if (e.key === "Tab") {
          e.preventDefault();
          root.current?.querySelector("button")?.focus();
        }
      }}
    >
      <div className="arrival-map">
        <Image
          src="/assets/campus-intro-map.svg"
          alt=""
          fill
          unoptimized
          loading="eager"
          className="arrival-map-image"
        />
        <svg
          className="arrival-traffic"
          viewBox="-30 -24 60 48"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {paths.map((path, i) => (
            <g key={i}>
              <circle
                r=".22"
                fill={i % 2 ? "#f3b4cf" : "#99e1d6"}
                opacity=".35"
              >
                <animateMotion
                  dur={`${5 + i}s`}
                  repeatCount="indefinite"
                  path={path}
                />
              </circle>
              <circle r=".08" fill="#fff1df">
                <animateMotion
                  dur={`${5 + i}s`}
                  repeatCount="indefinite"
                  path={path}
                />
              </circle>
            </g>
          ))}
        </svg>
      </div>
      <div className="arrival-map-shade" />
      <div className="arrival-top">
        <span>SMS CUSAT · KOCHI</span>
        <button onClick={onComplete}>
          Skip <ArrowRight size={15} />
        </button>
      </div>
      <motion.div
        className="arrival-logo"
        initial={{ opacity: 0, scale: 0.9, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="arrival-logo-shadow" aria-hidden="true">
          41
        </span>
        <span className="arrival-logo-top">talen</span>
        <span className="arrival-logo-bottom">
          time<span>41</span>
        </span>
        <span className="arrival-logo-location">COCHIN UNIVERSITY</span>
      </motion.div>
      <div
        ref={status}
        className="arrival-status"
        role="progressbar"
        aria-label="Opening TALENTIME"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <div>
          <span>Loading campus</span>
          <span ref={number}>00%</span>
        </div>
        <div className="arrival-track">
          <i ref={bar} style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </motion.div>
  );
}
