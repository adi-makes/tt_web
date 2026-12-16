"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { TalentimeLogo } from "@/components/assets";

export interface NavItem {
  label: string;
  href: string;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "Events", href: "#events" },
  { label: "Highlights", href: "#highlights" },
  { label: "Venue", href: "#venue" },
  { label: "Team", href: "#team" },
];

const SECONDARY_LINKS = [
  { label: "About SMS", href: "#footer" },
  { label: "Schedule", href: "#events" },
  { label: "Sponsors", href: "#sponsors" },
  { label: "Register", href: "#register" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "X (Twitter)", href: "https://x.com" },
  { label: "YouTube", href: "https://youtube.com" },
  { label: "Facebook", href: "https://facebook.com" },
];

interface NavbarProps {
  items?: NavItem[];
  activeHref?: string;
  onRegisterClick?: () => void;
}

export function Navbar({
  items = DEFAULT_NAV_ITEMS,
  activeHref = "#home",
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeLabel =
    items.find((item) => item.href === activeHref)?.label ?? "Home";

  return (
    <header className="fixed inset-x-0 top-4 z-40 mx-auto w-full max-w-[1440px] px-4 sm:px-8">
      <motion.nav
        layout
        aria-label="Primary navigation"
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-white/15 bg-[#1B102E]/75 px-4 py-2.5 shadow-[0_12px_40px_rgba(10,4,22,0.65)] backdrop-blur-xl sm:px-6"
      >
        {/* Top Bar: Left Logo (unclipped) + Center Active Page + Right Hamburger */}
        <div className="relative flex items-center justify-between">
          <a
            href="#home"
            onClick={() => setIsOpen(false)}
            className="relative z-10 -my-5 flex shrink-0 items-center"
          >
            <TalentimeLogo
              animate={false}
              className="h-16 w-auto drop-shadow-[0_6px_18px_rgba(13,4,23,0.9)] sm:h-20"
            />
          </a>

          <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-xs font-semibold tracking-[0.2em] text-white/85 uppercase sm:text-sm">
            {activeLabel}
          </span>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-white/85 transition-colors hover:text-white"
          >
            <motion.span
              key={isOpen ? "close" : "menu"}
              initial={{ opacity: 0, rotate: -45, scale: 0.85 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 45, scale: 0.85 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center"
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </motion.span>
          </button>
        </div>

        {/* Expanding Menu Content Inside the Same Pill */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="navbar-expanded-content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-4 flex flex-col gap-6 border-t border-white/10 pt-6 pb-4">
                {/* Row 1: Primary Navigation Links */}
                <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center sm:gap-x-10">
                  {items.map((item, idx) => {
                    const isActive = item.href === activeHref;
                    return (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{
                          duration: 0.35,
                          delay: 0.08 + idx * 0.045,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <a
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          className={`inline-block text-xl font-medium tracking-tight transition-colors sm:text-2xl ${
                            isActive
                              ? "text-[#FF5CA8]"
                              : "text-white/90 hover:text-[#7DD3FC]"
                          }`}
                        >
                          {item.label}
                        </a>
                      </motion.li>
                    );
                  })}
                </ul>

                {/* Row 2: Festival (left) & Follow us (right) */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{
                    duration: 0.38,
                    delay: 0.18,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex items-start justify-center gap-16 border-t border-white/10 pt-5 text-center sm:gap-24"
                >
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-white/45 uppercase">
                      Festival
                    </p>
                    <ul className="mt-3 flex flex-col gap-2 text-sm text-white/75">
                      {SECONDARY_LINKS.map((link) => (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            onClick={() => setIsOpen(false)}
                            className="transition-colors hover:text-white"
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-white/45 uppercase">
                      Follow us
                    </p>
                    <ul className="mt-3 flex flex-col gap-2 text-sm text-white/75">
                      {SOCIAL_LINKS.map((social) => (
                        <li key={social.label}>
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setIsOpen(false)}
                            className="transition-colors hover:text-white"
                          >
                            {social.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  );
}
