"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { TalentimeLogo } from "@/components/assets";
import { Button } from "@/components/ui";

export interface NavItem {
  label: string;
  href: string;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#about" },
  { label: "EVENTS", href: "#events" },
  { label: "SCHEDULE", href: "#schedule" },
  { label: "GALLERY", href: "#gallery" },
  { label: "SPONSORS", href: "#sponsors" },
];

interface NavbarProps {
  items?: NavItem[];
  activeHref?: string;
  onRegisterClick?: () => void;
}

export function Navbar({
  items = DEFAULT_NAV_ITEMS,
  activeHref = "#home",
  onRegisterClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-4 z-40 mx-auto w-full max-w-[1440px] px-4 sm:px-8">
      <nav
        aria-label="Primary navigation"
        className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#1B102E]/65 px-4 py-2.5 shadow-[0_12px_40px_rgba(10,4,22,0.55)] backdrop-blur-xl sm:px-6"
      >
        {/* Left: Emblem breaking out of the navbar pill */}
        <a href="#home" className="relative z-10 -my-5 flex shrink-0 items-center">
          <TalentimeLogo
            animate={false}
            className="h-16 w-auto sm:h-20 drop-shadow-[0_6px_18px_rgba(13,4,23,0.9)]"
          />
        </a>

        {/* Center: Desktop Links */}
        <ul className="hidden items-center gap-5 lg:flex xl:gap-7">
          {items.map((item) => {
            const isActive = item.href === activeHref;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={`relative px-1.5 py-1 text-xs font-semibold tracking-[0.14em] uppercase transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-1 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#FF5CA8] to-[#F7A74B]" />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right: CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={onRegisterClick}
            className="hidden sm:inline-flex"
          >
            REGISTER NOW
          </Button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/15 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mt-2 rounded-2xl border border-white/15 bg-[#160B29]/95 p-4 backdrop-blur-xl lg:hidden">
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2 text-xs font-semibold tracking-[0.14em] text-white/85 uppercase hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setMobileOpen(false);
              onRegisterClick?.();
            }}
            className="mt-3 w-full"
          >
            REGISTER NOW
          </Button>
        </div>
      )}
    </header>
  );
}
