import React from "react";
import { SocialLinks } from "@/components/ui";

const QUICK_LINKS = [
  { label: "Events", href: "#events" },
  { label: "Sponsors", href: "#sponsors" },
  { label: "Register", href: "#register" },
  { label: "Team", href: "#team" },
  { label: "Schedule", href: "#schedule" },
  { label: "FAQ", href: "#faq" },
];

export function Footer() {
  return (
    <footer className="relative z-10 w-full overflow-hidden bg-[#0B0617] px-4 pt-8 pb-8 sm:px-8 sm:pt-10 sm:pb-10">
      <img
        src="/assets/bg-footer.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_70%] select-none"
        draggable={false}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0617]/90 via-[#0B0617]/75 to-[#0B0617]/85"
      />
      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Top Row: Gradient Brand & Institution Crests */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <h2
            className="bg-gradient-to-b from-[#7DD3FC] via-white to-[#FF5CA8] bg-clip-text font-[family-name:var(--font-anton)] text-3xl tracking-[0.03em] text-transparent uppercase sm:text-4xl"
            style={{
              filter:
                "drop-shadow(0 0 10px rgba(96, 165, 250, 0.45)) drop-shadow(0 0 16px rgba(255, 92, 168, 0.55))",
            }}
          >
            TALENTIME 41
          </h2>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/5 text-[10px] font-bold tracking-wider text-white/85">
              CUSAT
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/5 text-[10px] font-bold tracking-wider text-white/85">
              SMS
            </div>
          </div>
        </div>

        {/* Middle 4-Column Grid */}
        <div className="grid grid-cols-1 gap-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* About SMS */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">
              ABOUT SMS
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Estd. 1971, Kochi&apos;s premier B-school, School of Management
              Studies, CUSAT.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">
              QUICK LINKS
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-white/80">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#FF5CA8]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">
              CONTACT US
            </h3>
            <div className="mt-3 space-y-1.5 text-sm text-white/80">
              <p>Email: talentime@cusat.ac.in</p>
              <p>+91 630 8994-4107</p>
            </div>
            <SocialLinks className="mt-3" />
          </div>

          {/* Venue */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/60 uppercase">
              VENUE
            </h3>
            <p className="mt-3 text-sm text-white/80">
              Kalamassery, Kochi, Kerala
            </p>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-white/15 pt-6 text-center">
          <p className="text-xs tracking-[0.06em] text-white/55">
            &copy; 2026 School of Management Studies, CUSAT. All Rights
            Reserved. Designed in GTA Vice City Theme.
          </p>
        </div>
      </div>
    </footer>
  );
}
