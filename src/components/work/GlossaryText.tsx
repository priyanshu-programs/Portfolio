"use client";

import { useRef, type ReactNode } from "react";
import Image from "@/components/ui/SiteImage";
import { CLAUDE_MARK, OPENAI_MARK } from "@/components/ui/brandMarks";

/**
 * Terms in case-study copy that get the highlighter-swipe underline
 * (`.ink-swipe`) and a hover card. Sanity stores the overview paragraphs as
 * plain strings, so terms are matched in the text here rather than marked up in
 * the CMS: write the term as-is in the Studio and it lights up on its own. Only
 * the first matching term per paragraph is marked.
 *
 * Two kinds of card:
 * - paper: the term links to a source, and the card previews its first page.
 * - logos: the term names products, and the card shows their marks, each one a
 *   link to the product page.
 */
type Paper = {
  kind: "paper";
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

type Tool = { name: string; href: string; mark: string; color: string };
type Logos = { kind: "logos"; tools: Tool[] };

type Entry = Paper | Logos;

const GLOSSARY: Record<string, Entry> = {
  ICM: {
    kind: "paper",
    href: "https://arxiv.org/abs/2603.16021",
    image: "/images/quil/icm-paper.jpg",
    imageWidth: 1468,
    imageHeight: 741,
    source: "arXiv:2603.16021 · 2026",
    title: "Interpretable Context Methodology: Folder Structure as Agentic Architecture",
    authors: "Jake Van Clief, David McDermott",
  },
  "AI coding tools": {
    kind: "logos",
    tools: [
      {
        name: "Claude Code",
        href: "https://claude.com/product/claude-code",
        mark: CLAUDE_MARK,
        color: "#D97757",
      },
      {
        name: "Codex",
        href: "https://openai.com/codex/",
        mark: OPENAI_MARK,
        color: "#000000",
      },
    ],
  },
};

// Longest first, so a longer term wins over one it contains.
const PATTERN = new RegExp(
  `\\b(${Object.keys(GLOSSARY)
    .sort((a, b) => b.length - a.length)
    .join("|")})\\b`
);

const PAPER_W = 340;
const LOGOS_W = 248;
const EDGE = 16;

const CARD_SURFACE = {
  backgroundColor: "#fff",
  borderColor: "rgba(0,0,0,0.08)",
  color: "#1d1d1f",
} as const;
const CARD_CLASS =
  "block translate-y-1 overflow-hidden rounded-[6px] border shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] transition-[transform,box-shadow] duration-200 ease-out group-hover/term:translate-y-0 group-focus-within/term:translate-y-0";

/**
 * Shared hover shell: the term, plus a card above it that opens on hover or
 * focus. The card's wrapper is a hover bridge: its transparent bottom padding
 * fills the gap between the term and the card, so the pointer can travel up
 * into the card without leaving the group. Hiding waits 250ms (delay-250,
 * cleared on hover) so a slightly off path doesn't drop the card.
 */
function HoverTerm({
  width,
  trigger,
  card,
  cardHidden,
}: {
  width: number;
  trigger: ReactNode;
  card: ReactNode;
  /** True when the card only repeats the term's own link (keep it from AT). */
  cardHidden: boolean;
}) {
  const cardRef = useRef<HTMLSpanElement>(null);

  // Centred over the term by default; nudged back inside the viewport when the
  // term sits near an edge. Measured on enter or focus anywhere in the group
  // (the term is its first child), so it follows layout changes.
  const place = (group: HTMLElement) => {
    const el = cardRef.current;
    const anchor = group.firstElementChild;
    if (!el || !anchor) return;
    const r = anchor.getBoundingClientRect();
    const centre = r.left + r.width / 2;
    const left = Math.min(Math.max(centre - width / 2, EDGE), window.innerWidth - width - EDGE);
    el.style.setProperty("--shift", `${left - (centre - width / 2)}px`);
  };

  return (
    <span
      className="group/term relative inline-block"
      onPointerEnter={(e) => place(e.currentTarget)}
      onFocus={(e) => place(e.currentTarget)}
    >
      {trigger}
      <span
        ref={cardRef}
        aria-hidden={cardHidden || undefined}
        className="invisible absolute bottom-full left-1/2 z-30 block pb-3 opacity-0 transition-[opacity,visibility] delay-250 duration-200 ease-out group-hover/term:visible group-hover/term:opacity-100 group-hover/term:delay-0 group-focus-within/term:visible group-focus-within/term:opacity-100 group-focus-within/term:delay-0"
        style={{ width, marginLeft: `calc(${-width / 2}px + var(--shift, 0px))` }}
      >
        {card}
      </span>
    </span>
  );
}

function PaperTerm({ term, paper }: { term: string; paper: Paper }) {
  return (
    <HoverTerm
      width={PAPER_W}
      cardHidden
      trigger={
        <a
          href={paper.href}
          target="_blank"
          rel="noreferrer"
          className="ink-swipe"
          aria-label={`${term}: ${paper.title}, ${paper.authors} (opens in a new tab)`}
        >
          {term}
        </a>
      }
      card={
        // The card is its own link to the same source; kept out of the tab
        // order since the term itself is the keyboard stop.
        <a
          href={paper.href}
          target="_blank"
          rel="noreferrer"
          tabIndex={-1}
          className={`${CARD_CLASS} hover:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.45)]`}
          style={CARD_SURFACE}
        >
          <Image
            src={paper.image}
            alt=""
            width={paper.imageWidth}
            height={paper.imageHeight}
            sizes={`${PAPER_W}px`}
            className="block h-auto w-full border-b border-black/5"
          />
          <span className="block px-4 py-3 text-left">
            <span className="flex items-center justify-between gap-3 text-[0.75rem] leading-[1.4]">
              <span className="text-black/55">{paper.source}</span>
              <span className="font-medium">Read the paper ↗</span>
            </span>
          </span>
        </a>
      }
    />
  );
}

function LogosTerm({ term, logos }: { term: string; logos: Logos }) {
  return (
    <HoverTerm
      width={LOGOS_W}
      cardHidden={false}
      trigger={
        // Not a link: the term names products rather than pointing anywhere,
        // so it is a focus stop (tabIndex 0) that opens the card, whose marks
        // are the links. The copy itself names the tools, so no extra label.
        <span
          tabIndex={0}
          className="ink-swipe cursor-default outline-none focus-visible:outline-1 focus-visible:outline-offset-2"
        >
          {term}
        </span>
      }
      card={
        <span className={`${CARD_CLASS} grid grid-cols-2`} style={CARD_SURFACE}>
          {logos.tools.map((tool, i) => (
            <a
              key={tool.name}
              href={tool.href}
              target="_blank"
              rel="noreferrer"
              className={`flex flex-col items-center gap-2.5 px-3 pb-3.5 pt-4 transition-colors hover:bg-black/[0.03] ${i > 0 ? "border-l border-black/5" : ""}`}
              aria-label={`${tool.name} (opens in a new tab)`}
            >
              <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
                <path d={tool.mark} fill={tool.color} />
              </svg>
              <span className="text-[0.8125rem] font-medium leading-none">{tool.name}</span>
            </a>
          ))}
        </span>
      }
    />
  );
}

/** Returns the paragraph with its first glossary term marked up. */
export function withGlossary(text: string): ReactNode {
  const match = PATTERN.exec(text);
  if (!match) return text;
  const term = match[1];
  const start = match.index;
  const entry = GLOSSARY[term];
  return (
    <>
      {text.slice(0, start)}
      {entry.kind === "paper" ? (
        <PaperTerm term={term} paper={entry} />
      ) : (
        <LogosTerm term={term} logos={entry} />
      )}
      {text.slice(start + term.length)}
    </>
  );
}
