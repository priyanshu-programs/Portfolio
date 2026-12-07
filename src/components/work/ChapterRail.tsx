"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "@/components/transition/SmartLink";
import s from "./ChapterRail.module.css";

/**
 * Editorial layout after stateofaidesign.com/chapters/tools: one chapter list
 * on the left that stays pinned while every chapter scrolls past on the right.
 * The columns match CaseStudy.tsx's overview grid, so the right-hand text
 * lines up with the overview's. The list is a single element for the whole
 * run, so it never re-mounts between chapters; only the marker moves. It lets
 * go when the last chapter arrives and scrolls off with it. Each child must be a
 * section whose id matches one entry in `chapters`. Below lg it's one column
 * and the list is hidden.
 */

export type ChapterLink = { id: string; label: string };

export default function ChapterRail({
  chapters,
  children,
}: {
  chapters: readonly ChapterLink[];
  children: ReactNode;
}) {
  const navRef = useRef<HTMLElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  // The list stays pinned until the last chapter reaches it, then scrolls away
  // with that chapter. Sticky lets go at the end of its column, so the column
  // is cut to end where the last chapter starts (plus the list's own height):
  // the moment that chapter's top meets the list, both move on together.
  useEffect(() => {
    const side = sideRef.current;
    const nav = navRef.current;
    const main = mainRef.current;
    const last = document.getElementById(chapters[chapters.length - 1]?.id ?? "");
    if (!side || !nav || !main || !last) return;

    const fit = () => {
      const stop = last.getBoundingClientRect().top - main.getBoundingClientRect().top;
      side.style.height = `${Math.round(stop + nav.offsetHeight)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(main);
    ro.observe(nav);
    return () => {
      ro.disconnect();
      side.style.removeProperty("height");
    };
  }, [chapters]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const links = Array.from(nav.querySelectorAll<HTMLElement>("[data-chapter]"));
    const mark = (id: string) =>
      links.forEach((a) =>
        a.dataset.chapter === id
          ? a.setAttribute("aria-current", "location")
          : a.removeAttribute("aria-current"),
      );

    // A chapter counts as current while it crosses the middle of the screen.
    const triggers = chapters.flatMap((c) => {
      const el = document.getElementById(c.id);
      if (!el) return [];
      return ScrollTrigger.create({
        trigger: el,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => self.isActive && mark(c.id),
      });
    });
    mark(chapters[0]?.id ?? "");
    return () => triggers.forEach((t) => t.kill());
  }, [chapters]);

  return (
    <div className={s.rail}>
      <aside ref={sideRef} className={s.side}>
        <nav ref={navRef} className={s.nav} aria-label="Chapters">
          <ol>
            {chapters.map((c) => (
              <li key={c.id}>
                <Link href={`#${c.id}`} className={s.navLink} data-chapter={c.id}>
                  <span className={s.line} aria-hidden="true" />
                  {c.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
      <div ref={mainRef} className={s.main}>{children}</div>
    </div>
  );
}
