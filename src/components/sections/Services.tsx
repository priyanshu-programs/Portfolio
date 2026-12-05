"use client";

import React, { useEffect, useRef } from "react";
import Image from "@/components/ui/SiteImage";
import Link from "@/components/transition/SmartLink";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSiteContent } from "@/components/ContentProvider";
import ServiceFigure, { type ServiceFigureKind } from "@/components/ui/ServiceFigure";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_LANDSCAPE = "/images/services.png";
const DEFAULT_ORNAMENT = "/images/ornament-1.jpg";

const SERVICE_CARDS = [
  {
    title: "Design Engineering",
    copy: "Brand identities, UI/UX, and websites designed around your business.",
    bg: "#FFFCFA",
    text: "#13284b",
    muted: "rgba(19,40,75,0.72)",
    position: "left center",
    icon: "trend",
  },
  {
    title: "Full Stack Engineering",
    copy: "Custom websites and apps, built for performance and SEO, AEO, and GEO.",
    bg: "#13284b",
    text: "#FFFCFA",
    muted: "rgba(255,252,250,0.72)",
    position: "center center",
    icon: "nodes",
  },
  {
    title: "AI Automation",
    copy: "AI integrations that handle repetitive work and give your team time back.",
    bg: "#1D222E",
    text: "#FFFCFA",
    muted: "rgba(255,252,250,0.62)",
    position: "right center",
    icon: "wand",
  },
];

/* Drawings are for phone cards only, below 640px (owner's choice); tablets and
   the desktop deck keep the small icon. Each drawing is tied to the card's position, like
   its colour: the CMS only supplies the words. */
const FIGURE_ORDER: ServiceFigureKind[] = ["design", "stack", "automation"];

type ServiceIconProps = {
  type: string;
};

const ServiceIcon = ({ type }: ServiceIconProps) => {
  if (type === "trend") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden className="size-[22px]">
        <path
          d="M7 21.5l6.2-6.2 4.2 4.2L25 11.8"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          d="M19.5 11.8H25v5.5"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (type === "nodes") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden className="size-[24px]">
        <circle cx="10" cy="10" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="21.5" cy="15" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="11.8" cy="23" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" aria-hidden className="size-[23px]">
      <path
        d="M8 23.5 23.5 8"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <path
        d="m19.5 8.5 4 4M10.5 7.5l1.1-3 1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1Zm12 12 0.8-2.1 0.8 2.1 2.1 0.8-2.1 0.8-0.8 2.1-0.8-2.1-2.1-0.8 2.1-0.8Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.3"
      />
    </svg>
  );
};

/* ── The heading's layout, for ANY text (default or CMS) ─────────────────
   The owner's reference is the default heading: a staggered four-line block.
   CMS text used to be dumped in as plain text and lost all of it, so the
   structure is now derived from the lines instead of hand-built per string:

   - each line the editor types is one line (leading spaces ignored);
   - the first line is indented, the last indented further (2+ lines);
   - the second-to-last line is muted (4+ lines);
   - the ornament pill goes where the editor types [img]; with no token, at
     the word break nearest the middle of line 2 (line 1 if fewer than 3).

   Indents are em padding, not runs of spaces, so they scale with the type. */

const ORNAMENT_TOKEN = /\s*\[img\]\s*/i;

const DEFAULT_HEADING =
  "Your website is the\nfirst impression [img] for every client\nyou will ever have.\nIt should be worth having.";

type HeadingLine = {
  before: string;
  /** Text after the ornament; null when this line has no ornament. */
  after: string | null;
  indent: "lead" | "tail" | null;
  muted: boolean;
};

const splitNearMiddle = (line: string): [string, string] => {
  const words = line.split(" ");
  if (words.length < 2) return [line, ""];
  let best = 1;
  let bestDiff = Infinity;
  for (let k = 1; k < words.length; k++) {
    const left = words.slice(0, k).join(" ").length;
    const diff = Math.abs(left - (line.length - left - 1));
    if (diff < bestDiff) {
      bestDiff = diff;
      best = k;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
};

const parseHeading = (text: string): HeadingLine[] => {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l && l.replace(ORNAMENT_TOKEN, "").trim());
  const n = lines.length;
  const tokenLine = lines.findIndex((l) => ORNAMENT_TOKEN.test(l));
  const ornamentLine = tokenLine >= 0 ? tokenLine : n >= 3 ? 1 : 0;

  return lines.map((line, i) => {
    let before = line;
    let after: string | null = null;
    if (i === ornamentLine) {
      if (tokenLine >= 0) {
        const at = line.search(ORNAMENT_TOKEN);
        before = line.slice(0, at);
        after = line.slice(at).replace(ORNAMENT_TOKEN, " ").trim();
      } else {
        [before, after] = splitNearMiddle(line);
      }
    }
    // Only the first token places the pill; any others are dropped.
    before = before.replace(new RegExp(ORNAMENT_TOKEN.source, "gi"), " ").trim();
    if (after !== null) {
      after = after.replace(new RegExp(ORNAMENT_TOKEN.source, "gi"), " ").trim();
    }
    return {
      before,
      after,
      indent: n >= 2 && i === n - 1 ? "tail" : n >= 2 && i === 0 ? "lead" : null,
      muted: n >= 4 && i === n - 2,
    };
  });
};

/** `stacked`: one block per line with the indents (desktop). Otherwise the
 *  same pieces flow inline, centred, for the narrow mobile column. */
const StructuredHeading = ({
  text,
  ornamentSrc,
  stacked,
}: {
  text: string;
  ornamentSrc: string;
  stacked: boolean;
}) => {
  const lines = parseHeading(text);
  return (
    <>
      {lines.map((line, i) => {
        const body = (
          <>
            {line.before}
            {line.after !== null && (
              <>
                {line.before ? " " : ""}
                <span
                  aria-hidden
                  className={`inline-block align-middle ${stacked ? "mx-[0.3em]" : "mx-2"} w-[2.8em] h-[1em] relative overflow-hidden rounded-[2em] top-[-0.1em]`}
                >
                  <Image src={ornamentSrc} alt="" fill className="object-cover" />
                </span>
                {line.after ? ` ${line.after}` : ""}
              </>
            )}
          </>
        );
        const tone = line.muted ? "text-[#858EA3]" : "";
        if (!stacked) {
          return (
            <span key={i} className={tone}>
              {i > 0 ? " " : ""}
              {body}
            </span>
          );
        }
        const indent =
          line.indent === "lead" ? "pl-[2.4em]" : line.indent === "tail" ? "pl-[4.3em]" : "";
        return (
          <span key={i} className={`block ${indent} ${tone}`}>
            {body}
          </span>
        );
      })}
    </>
  );
};

export default function Services() {
  const services = useSiteContent()?.services;

  // Merge CMS copy into the fixed 3-card deck by index; styling/positions and
  // the exact card count (the flip animation asserts 3) stay in code.
  const cards = SERVICE_CARDS.map((card, i) => ({
    ...card,
    title: services?.cards?.[i]?.title ?? card.title,
    copy: services?.cards?.[i]?.copy ?? card.copy,
    icon: services?.cards?.[i]?.iconKey ?? card.icon,
  }));
  const ornamentSrc = services?.ornament ?? DEFAULT_ORNAMENT;
  const landscapeImage = `url("${services?.landscape ?? DEFAULT_LANDSCAPE}")`;
  const headingText = services?.heading?.trim() || DEFAULT_HEADING;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const visualRefs = useRef<(HTMLDivElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  /* The 3D flip wrapper around each card's two faces. Held as a real ref
     rather than derived with `visual.parentElement`: the cleanup below runs
     while React may already have detached the visual, at which point
     `parentElement` is null and killTweensOf silently skips the wrapper,
     leaving live tweens pointed at nodes React is deleting. */
  const flipWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const stage = stageRef.current;
        const heading = headingRef.current;
        const deck = deckRef.current;
        const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
        const visuals = visualRefs.current.filter(Boolean) as HTMLDivElement[];
        const contents = contentRefs.current.filter(Boolean) as HTMLDivElement[];
        const flipWrappers = flipWrapperRefs.current.filter(
          Boolean
        ) as HTMLDivElement[];

        if (
          !stage ||
          !heading ||
          !deck ||
          cards.length !== 3 ||
          visuals.length !== 3 ||
          contents.length !== 3 ||
          flipWrappers.length !== 3
        ) {
          return;
        }

        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        gsap.set(deck, {
          gap: 0,
          width: "46vw",
          transformStyle: "preserve-3d",
        });
        gsap.set(heading, { y: 18, opacity: 0.78, filter: "blur(1px)" });
        gsap.set(cards, {
          x: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          scale: 1,
          transformOrigin: "center center",
          transformStyle: "preserve-3d",
        });
        gsap.set(cards[0], { borderRadius: "8px 0 0 8px", zIndex: 2 });
        gsap.set(cards[1], { borderRadius: "0px", zIndex: 3 });
        gsap.set(cards[2], { borderRadius: "0 8px 8px 0", zIndex: 2 });
        gsap.set(flipWrappers, {
          rotateY: 0,
          scale: 1,
          transformOrigin: "center center",
          transformStyle: "preserve-3d",
          force3D: true,
        });
        gsap.set(visuals, {
          z: 1,
          backfaceVisibility: "hidden",
        });
        gsap.set(contents, {
          rotateY: 180,
          z: -1,
          backfaceVisibility: "hidden",
        });

        if (reduceMotion) {
          gsap.set(heading, { y: 0, opacity: 1, filter: "blur(0px)" });
          gsap.set(deck, { gap: "1.6vw", width: "48vw" });
          gsap.set(cards, { borderRadius: "8px" });
          gsap.set(flipWrappers, { rotateY: -180 });
          gsap.set(cards[0], { x: "-2.15vw", y: "2.1vw", rotateY: 13, rotateZ: -7.8 });
          gsap.set(cards[1], { y: "0.2vw", scale: 1.035 });
          gsap.set(cards[2], { x: "2.15vw", y: "1.75vw", rotateY: -13, rotateZ: 7.8 });
          return;
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "+=120%",
            pin: true,
            /* Default `pinSpacing` deliberately. It was briefly set to false
               while chasing a removeChild crash blamed on the spacer's
               re-parenting; that theory was wrong HERE - this pin targets an
               inner div React never removes on its own. It is exactly right
               for a pinned component ROOT under a conditional mount; see the
               wrapper note in CtaCollage. Losing the spacer's
               contributed height shortened the page enough that this pin
               released early and the following section rode up over the cards
               mid-timeline. The spacer is what buys the +=240% its runway. */
            scrub: 0.85,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // Pinned triggers change document height via their .pin-spacer, so
            // they must refresh before anything below them measures the page.
            refreshPriority: 1,
          },
          defaults: { ease: "none" },
        });

        tl.to(
          heading,
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.18,
            ease: "power2.out",
          },
          0
        )
          .to(
            deck,
            {
              gap: "1.6vw",
              width: "48vw",
              duration: 0.34,
              ease: "power2.inOut",
            },
            0.2
          )
          .to(
            cards,
            {
              borderRadius: "8px",
              duration: 0.34,
              ease: "power2.inOut",
            },
            0.2
          )
          .to(
            flipWrappers,
            {
              scale: 1.018,
              duration: 0.3,
              ease: "power2.inOut",
            },
            0.2
          )
          .to(
            flipWrappers,
            {
              rotateY: -180,
              duration: 0.5,
              stagger: { each: 0.025, from: "center" },
              ease: "power3.inOut",
            },
            0.36
          )
          .to(
            cards[0],
            {
              x: "-2.15vw",
              y: "2.1vw",
              rotateY: 13,
              rotateZ: -7.8,
              duration: 0.5,
              ease: "power3.inOut",
            },
            0.36
          )
          .to(
            cards[1],
            {
              y: "0.2vw",
              scale: 1.035,
              duration: 0.5,
              ease: "power3.inOut",
            },
            0.36
          )
          .to(
            cards[2],
            {
              x: "2.15vw",
              y: "1.75vw",
              rotateY: -13,
              rotateZ: 7.8,
              duration: 0.5,
              ease: "power3.inOut",
            },
            0.36
          )
          .to({}, { duration: 0.16 });

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
          gsap.killTweensOf([heading, deck, ...cards, ...visuals, ...contents, ...flipWrappers]);
        };
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.set(
          [
            headingRef.current,
            deckRef.current,
            ...cardRefs.current,
            ...visualRefs.current,
            ...contentRefs.current,
          ],
          { clearProps: "all" }
        );
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate w-full overflow-hidden bg-[#FFFCFA] px-6 text-black sm:px-10 lg:px-0 pb-12 lg:pb-32"
    >
      {/*
        Mobile and desktop are two parallel trees (this one, and the
        `hidden lg:block` stage below), because the desktop version is driven by
        a GSAP 3D card deck that has no mobile equivalent. CSS hides one, but
        both ship in the HTML — so every heading here was being served twice.
        Crawlers and screen readers read the DOM, not the media query, and saw
        duplicate h2/h3 text on the page.

        Rather than merge the trees (which would mean unpicking the GSAP
        timeline), this copy is marked aria-hidden and its headings are demoted
        to plain divs. The desktop tree keeps the semantic h2/h3, so exactly one
        set exists in the accessibility tree and in what Googlebot parses.
        Visual output is unchanged: the classes and text stay identical.
      */}
      <div className="py-16 lg:hidden" aria-hidden>
        <div
          className="mx-auto max-w-[800px] text-center font-light leading-[1.3] text-[#1D222E] drop-shadow-none text-[31px] sm:text-[42px] whitespace-pre-wrap"
          style={{ fontFamily: "var(--font-manrope-stack)", fontWeight: 300 }}
        >
          <StructuredHeading text={headingText} ornamentSrc={ornamentSrc} stacked={false} />
        </div>

        <div
          aria-hidden
          className="mx-auto mt-9 aspect-[15/7] max-w-[680px] overflow-hidden rounded-[8px]"
          style={{
            backgroundImage: landscapeImage,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        />

        <div className="mx-auto mt-8 grid max-w-[720px] grid-cols-1 gap-4 sm:grid-cols-3">
          {cards.map((card, index) => (
            <Link
              key={card.title}
              href="/contact"
              aria-label={`${card.title.replace(/\n/g, " ")} — get in touch`}
              className="flex min-h-[286px] flex-col justify-between rounded-[8px] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)]"
              style={{ backgroundColor: card.bg, color: card.text }}
            >
              <div className="hidden opacity-65 sm:block">
                <ServiceIcon type={card.icon} />
              </div>
              <ServiceFigure
                kind={FIGURE_ORDER[index]}
                background={card.bg}
                className="mb-5 min-h-[150px] w-full flex-1 basis-0 sm:hidden"
              />
              <div>
                {/* div, not h3 — see the aria-hidden note at the top of this
                    mobile tree. The desktop copy carries the real heading. */}
                <div
                  className="whitespace-pre-line text-[29px] leading-[0.98]"
                  style={{ fontFamily: "var(--font-manrope-stack)", fontWeight: 400 }}
                >
                  {card.title}
                </div>
                <p
                  className="mt-3 text-[17px] leading-[1.45] opacity-90"
                  style={{
                    color: card.muted,
                    fontFamily: "var(--font-manrope-stack)",
                    fontWeight: 300,
                  }}
                >
                  {card.copy}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div ref={stageRef} className="relative hidden h-[100dvh] min-h-[680px] lg:block">
        <div className="flex h-[100dvh] min-h-[680px] flex-col items-center justify-center [perspective:1500px]">
          <h2
            ref={headingRef}
            className="mb-[7vh] text-left text-[clamp(28px,2.55vw,calc(48px*var(--fluid-scale)))] font-light leading-[1.3] text-[#1D222E] drop-shadow-none whitespace-pre-wrap max-w-[calc(1000px*var(--fluid-scale))]"
            style={{ fontFamily: "var(--font-manrope-stack)", fontWeight: 300 }}
          >
            <StructuredHeading text={headingText} ornamentSrc={ornamentSrc} stacked />
          </h2>

          {/* One hit target for the whole deck rather than three per-card
              links. Each card is painted rotated (rotateZ ±7.8, rotateY ±13)
              and translated, but a link is hit-tested as its un-rotated
              rectangle — so the middle card's box, sitting on top at zIndex 3,
              swallowed the tilted corners of both neighbours and left dead
              zones across the visible faces. All three cards pointed at
              /contact anyway, so a single target removes the overlap problem
              instead of fighting the rotation geometry. */}
          <div className="relative">
            <div
              ref={deckRef}
              className="flex items-stretch justify-center [transform-style:preserve-3d] will-change-transform"
              style={{ gap: 0, width: "46vw" }}
            >
            {cards.map((card, index) => (
              <div
                key={card.title}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className="relative aspect-[5/7] flex-1 [transform-style:preserve-3d] will-change-transform"
                style={{
                  borderRadius:
                    index === 0
                      ? "8px 0 0 8px"
                      : index === 1
                        ? "0px"
                        : "0 8px 8px 0",
                  color: card.text,
                  perspective: "1200px",
                  marginLeft: index > 0 ? "-1px" : undefined,
                }}
              >
                <div
                  ref={(el) => {
                    flipWrapperRefs.current[index] = el;
                  }}
                  className="absolute inset-0 shadow-[0_28px_80px_rgba(0,0,0,0.36)] [transform-style:preserve-3d] will-change-transform"
                  /* Faces stay out of hit-testing: they sit inside a
                     rotateY(-180) subtree under the card's perspective, so the
                     browser resolves them against the accumulated 3D matrix and
                     their responsive region lands mirrored against what's
                     painted. Nothing here should compete with the deck-wide
                     link below. */
                  style={{
                    borderRadius: "inherit",
                    backgroundColor: card.bg,
                    pointerEvents: "none",
                  }}
                >
                  <div
                    ref={(el) => {
                      visualRefs.current[index] = el;
                    }}
                    aria-hidden
                    className="absolute inset-0 -right-px overflow-hidden will-change-transform"
                    style={{
                      backfaceVisibility: "hidden",
                      backgroundImage: landscapeImage,
                      backgroundPosition: card.position,
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "300% 100%",
                      borderRadius: "inherit",
                      transform: "translateZ(1px)",
                      WebkitBackfaceVisibility: "hidden",
                      pointerEvents: "none",
                    }}
                  />

                  <div
                    ref={(el) => {
                      contentRefs.current[index] = el;
                    }}
                    className="absolute inset-0 flex flex-col justify-between overflow-hidden p-[clamp(20px,1.55vw,30px)] will-change-transform"
                    style={{
                      backfaceVisibility: "hidden",
                      backgroundColor: card.bg,
                      borderRadius: "inherit",
                      color: card.text,
                      opacity: 1,
                      transform: "rotateY(180deg) translateZ(1px)",
                      WebkitBackfaceVisibility: "hidden",
                      pointerEvents: "none",
                    }}
                  >
                    <div className="opacity-58">
                      <ServiceIcon type={card.icon} />
                    </div>
                    <div>
                      <h3
                        className="whitespace-pre-line text-[clamp(26px,1.8vw,calc(36px*var(--fluid-scale)))] leading-[0.98]"
                        style={{ fontFamily: "var(--font-manrope-stack)", fontWeight: 400 }}
                      >
                        {card.title}
                      </h3>
                      <p
                        className="mt-[clamp(12px,1.2vw,20px)] max-w-[34ch] text-[clamp(15px,1.15vw,calc(20px*var(--fluid-scale)))] leading-[1.45] opacity-90"
                        style={{
                          color: card.muted,
                          fontFamily: "var(--font-manrope-stack)",
                          fontWeight: 300,
                        }}
                      >
                        {card.copy}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            </div>

            {/* The only interactive element. Negative inset reaches the outer
                cards, which translate x by +/-2.15vw and y up to 2.1vw and so
                sit outside the deck's own box; without it their outer corners
                fall outside the hit area. Sits above the cards, whose faces are
                all pointer-events:none, so nothing competes for the pointer. */}
            <Link
              href="/contact"
              aria-label="Our services - get in touch"
              className="absolute z-10 -left-[3vw] -right-[3vw] -top-[1vw] -bottom-[3vw]"
            />
          </div>
        </div>
      </div>


    </section>
  );
}
