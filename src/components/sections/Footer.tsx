"use client";

import Link from "@/components/transition/SmartLink";
import { useSiteContent } from "@/components/ContentProvider";

const NAV_LINKS = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
];

const SOCIALS = [
  { label: "Instagram", href: "#" },
  { label: "X", href: "https://x.com/Proy_HQ" },
  { label: "Linkedin", href: "#" },
];

const DEFAULT_TIMEZONE = "IST — UTC +5:30";
const DEFAULT_EMAIL = "priyanshuroy.official19@gmail.com";
const DEFAULT_NAME = "Priyanshu Roy";

export default function Footer() {
  const settings = useSiteContent()?.settings;
  const navLinks = (settings?.navLinks?.length ? settings.navLinks : NAV_LINKS).map(
    (link) => {
      // Pinned in code like Contact: the CMS copy of this link still points
      // at the old "/#services" home-page anchor.
      const label = link.label.trim().toLowerCase();
      if (label === "contact") return { ...link, href: "/contact" };
      if (label === "services") return { ...link, href: "/services" };
      return link;
    },
  );
  const socials = settings?.socials?.length ? settings.socials : SOCIALS;
  const timezone = settings?.timezone ?? DEFAULT_TIMEZONE;
  const email = settings?.email ?? DEFAULT_EMAIL;
  const name = settings?.name ?? DEFAULT_NAME;

  return (
    <footer className="relative w-full bg-cream overflow-hidden min-h-[520px] lg:h-screen flex flex-col">
      {/* Dark card — sits at top, fixed padding matches hero nav spacing */}
      <div className="px-4 sm:px-6 lg:px-[26px] pt-[26px] shrink-0">
        <div className="bg-ink text-white rounded-sm w-full px-6 md:px-10 py-6 md:py-7 lg:h-[50vh] flex flex-col justify-between font-[150]">
          {/* Top section: Nav and Socials aligned to the left */}
          <div className="flex gap-x-10 sm:gap-x-32 text-[clamp(1.0625rem,4.7vw,22px)]">
            {/* Column 1: nav */}
            <ul className="space-y-1">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="hover:opacity-70 transition-opacity">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Column 2: socials */}
            <ul className="space-y-1">
              {socials.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:opacity-70 transition-opacity"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom section: Timezone on the left, email on the right */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mt-10 sm:mt-16 gap-y-6">
            <div className="text-left">
              <p className="text-[18px] text-muted uppercase tracking-wider mb-3">
                Timezone
              </p>
              <p className="text-[clamp(1.0625rem,4.7vw,22px)]">{timezone}</p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-y-3">
              <div className="flex gap-x-6 text-[15px]">
                <Link href="/privacy" className="py-1 hover:opacity-70 transition-opacity">
                  Privacy
                </Link>
                <Link href="/terms" className="py-1 hover:opacity-70 transition-opacity">
                  Terms
                </Link>
              </div>
              <a
                href={`mailto:${email}`}
                className="text-[clamp(0.875rem,4.6vw,22px)] hover:opacity-70 transition-opacity"
              >
                {email}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Script name — grows to fill remaining height. Horizontal padding
          matches the dark card wrapper above so the signature fits between
          the card's left/right margins at every viewport width.

          The font size has NO floor, deliberately. "Priyanshu Roy" in Pinyon
          Script is 5.73em wide (measured in Chrome, Pinyon Script), so any floor F clips once the viewport drops below
          F*5.73 + padding — which is what a 112px floor paired with a 24vw
          term did here. 24vw also demanded well over 100% of the viewport on its own,
          so the name was cut at BOTH ends at every width up to ~1322px.

          15.6vw is set by the narrowest viewport, where the fixed padding is
          the largest fraction of the width: 320px allows just under 15.7%. The 221px
          ceiling takes over at about 1416px, so everything at and
          above 1440px renders at that size.

          Note this is the opposite of the hero marquee (Hero.tsx), whose
          raised floor is correct precisely because that text is MEANT to run
          past the edge. This one has to fit. */}
      <div className="relative flex-1 min-h-[320px] no-overflow px-4 sm:px-6 lg:px-[26px]">
        <span className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 whitespace-nowrap font-script leading-none select-none text-ink text-[clamp(0px,15.6vw,calc(221px*var(--fluid-scale)))]">
          {name}
        </span>
      </div>
    </footer>
  );
}
