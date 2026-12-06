"use client";

import { useRef, type ReactNode } from "react";
import Image from "@/components/ui/SiteImage";

/**
 * Terms in case-study copy that link out to their source, with a hover preview.
 * Sanity stores the overview paragraphs as plain strings, so terms are matched
 * in the text here rather than marked up in the CMS: write the term as-is in
 * the Studio and it links on its own. Only the first match per paragraph links.
 */
type Source = {
  href: string;
  /** Cropped first page (title + abstract), served from /public. */
  image: string;
  imageWidth: number;
  imageHeight: number;
  /** Short source line under the preview, e.g. the arXiv id. */
  source: string;
  title: string;
  authors: string;
};

const GLOSSARY: Record<string, Source> = {
  ICM: {
    href: "https://arxiv.org/abs/2603.16021",
    image: "/images/quil/icm-paper.jpg",
    imageWidth: 1468,
    imageHeight: 741,
    source: "arXiv:2603.16021 · 2026",
    title: "Interpretable Context Methodology: Folder Structure as Agentic Architecture",
    authors: "Jake Van Clief, David McDermott",
  },
};

const PATTERN = new RegExp(`\\b(${Object.keys(GLOSSARY).join("|")})\\b`);

/** Card width in px; also the edge-clamp budget. */
const CARD_W = 340;
const EDGE = 16;

function SourceLink({ term, source }: { term: string; source: Source }) {
  const cardRef = useRef<HTMLSpanElement>(null);

  // Centred over the term by default; nudged back inside the viewport when the
  // term sits near an edge. Measured on enter, so it follows layout changes.
  const place = (anchor: HTMLElement) => {
    const card = cardRef.current;
    if (!card) return;
    const r = anchor.getBoundingClientRect();
    const centre = r.left + r.width / 2;
    const left = Math.min(
      Math.max(centre - CARD_W / 2, EDGE),
      window.innerWidth - CARD_W - EDGE
    );
    card.style.setProperty("--shift", `${left - (centre - CARD_W / 2)}px`);
  };

  return (
    <span className="group/term relative inline-block">
      <a
        href={source.href}
        target="_blank"
        rel="noreferrer"
        onPointerEnter={(e) => place(e.currentTarget)}
        onFocus={(e) => place(e.currentTarget)}
        className="underline decoration-1 underline-offset-[0.2em] transition-colors hover:text-[var(--cs-ink)] focus-visible:text-[var(--cs-ink)]"
        aria-label={`${term}: ${source.title}, ${source.authors} (opens in a new tab)`}
      >
        {term}
      </a>
      {/* The outer span is a hover bridge: its transparent bottom padding fills
          the gap between the term and the card, so the pointer can travel up
          into the card without leaving the group. Hiding waits 250ms (delay-250,
          cleared on hover) so a slightly off path doesn't drop the card. */}
      <span
        ref={cardRef}
        aria-hidden="true"
        className="invisible absolute bottom-full left-1/2 z-30 block pb-3 opacity-0 transition-[opacity,visibility] delay-250 duration-200 ease-out group-hover/term:visible group-hover/term:opacity-100 group-hover/term:delay-0 group-focus-within/term:visible group-focus-within/term:opacity-100 group-focus-within/term:delay-0"
        style={{
          width: CARD_W,
          marginLeft: `calc(${-CARD_W / 2}px + var(--shift, 0px))`,
        }}
      >
      {/* The card is its own link to the same source; kept out of the tab
          order since the term itself is the keyboard stop. */}
      <a
        href={source.href}
        target="_blank"
        rel="noreferrer"
        tabIndex={-1}
        className="block translate-y-1 overflow-hidden rounded-[6px] border shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] transition-[transform,box-shadow] duration-200 ease-out group-hover/term:translate-y-0 group-focus-within/term:translate-y-0 hover:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.45)]"
        style={{
          backgroundColor: "#fff",
          borderColor: "rgba(0,0,0,0.08)",
          color: "#1d1d1f",
        }}
      >
        <Image
          src={source.image}
          alt=""
          width={source.imageWidth}
          height={source.imageHeight}
          sizes={`${CARD_W}px`}
          className="block h-auto w-full border-b border-black/5"
        />
        <span className="block px-4 py-3 text-left">
          <span className="flex items-center justify-between gap-3 text-[0.75rem] leading-[1.4]">
            <span className="text-black/55">{source.source}</span>
            <span className="font-medium">Read the paper ↗</span>
          </span>
        </span>
      </a>
      </span>
    </span>
  );
}

/** Returns the paragraph with its first glossary term turned into a source link. */
export function withGlossary(text: string): ReactNode {
  const match = PATTERN.exec(text);
  if (!match) return text;
  const term = match[1];
  const start = match.index;
  return (
    <>
      {text.slice(0, start)}
      <SourceLink term={term} source={GLOSSARY[term]} />
      {text.slice(start + term.length)}
    </>
  );
}
