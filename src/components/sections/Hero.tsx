"use client";

import {
  HERO_PORTRAIT_ATTR,
  LANDING_INTRO_DONE_EVENT,
  shouldPlayLandingIntro,
} from "@/components/transition/LandingIntro";
import Link from "@/components/transition/SmartLink";
import Image from "@/components/ui/SiteImage";
import TopNav from "@/components/ui/TopNav";
import { useSiteContent } from "@/components/ContentProvider";
import { resolveNavAppearance } from "@/lib/nav";
import { coalescedRefresh } from "@/lib/scrollRefresh";
import { Fragment, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import KineticLoader from "@/components/ui/KineticLoader";

gsap.registerPlugin(ScrollTrigger);

/* ─── Dash Separator ─────────────────────────── */
const DashSeparator = () => (
  <span className="mx-6 sm:mx-10 flex items-center">
    <span
      className="block bg-white"
      style={{ width: "0.75em", height: "0.035em" }}
    />
  </span>
);

/* ─── Inline SVG Noise (for the global overlay) ───────── */
const NoiseOverlay = () => (
  <svg className="noise-overlay" aria-hidden="true">
    <filter id="noise">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.65"
        numOctaves="3"
        stitchTiles="stitch"
      />
    </filter>
    <rect width="100%" height="100%" filter="url(#noise)" />
  </svg>
);

/* ─── Kinetic Loader ───────────────────────────────────── */
// Extracted to src/components/ui/KineticLoader.tsx

/* ─── Word-reveal helper ──────────────────────────────── */
/*
 * The `{" "}` after the inner span is load-bearing for SEO, not formatting.
 *
 * The visible gap between words comes from `mr-[0.25em]`, which is a margin —
 * so without a real space character anywhere, this heading's `textContent` was
 * one run-on token: `WebsiteDesigner&WebDeveloper`. Google's text extraction,
 * screen readers and AI crawlers all read the DOM, not the layout, so the most
 * important keyword phrase on the site was unreadable to every one of them.
 *
 * The space sits INSIDE the outer span, after the inner one, deliberately:
 * trailing whitespace in an inline-block is trimmed at render, so it adds no
 * width and the margin still owns the spacing — pixel-identical output. Putting
 * it between the outer spans instead would add a second gap on top of the
 * margin, and would introduce line-break opportunities where there are none
 * today (the heading is pre-split on `\n` into lines that are meant not to
 * wrap).
 */
const Reveal = ({ children }: { children: string }) => (
  <>
    {children.split(" ").map((w, i) => (
      <span
        key={i}
        // pb on the inner word puts descenders (the g in "Design Engineer")
        // inside the clip mask at leading-[1.15]; the matching -mb keeps the
        // margin box, and so the line spacing, unchanged.
        className="reveal-word inline-block overflow-hidden align-bottom mr-[0.25em] -mb-[0.2em]"
      >
        <span className="reveal-inner inline-block pb-[0.2em] will-change-transform">
          {w}
        </span>{" "}
      </span>
    ))}
  </>
);

const DEFAULT_NAME = "Priyanshu Roy";
const DEFAULT_HEADING = "AI Operator &\nFull Stack Developer";
const DEFAULT_PARAGRAPH = "I'm Priyanshu Roy. I build\nAI systems and custom\nsoftware for businesses.";
const DEFAULT_PILL = "Open to\nprojects";

export default function Hero() {
  const content = useSiteContent();
  const settings = content?.settings;
  const hero = content?.hero;

  const name = settings?.name ?? DEFAULT_NAME;
  // Blend stays the default here: the portrait scrolls under the nav, and a
  // flat ink would be swallowed by it at some point in the scroll.
  const { blend: navBlend, color: navColor } = resolveNavAppearance(settings);
  const marqueeText = hero?.marqueeText ?? name;
  const loaderText = hero?.loaderText; // Using default from KineticLoader if undefined
  const portraitSrc = hero?.portrait ?? "/images/hero-portrait.webp";
  const headingLines = (hero?.heading ?? DEFAULT_HEADING).split("\n");
  const paragraphLines = (hero?.paragraph ?? DEFAULT_PARAGRAPH).split("\n");
  const pillLines = (hero?.pillLabel ?? DEFAULT_PILL).split("\n");

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const marqueeRevealRef = useRef<HTMLDivElement>(null);
  const marqueeInnerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLAnchorElement>(null);
  const arrowRef = useRef<HTMLAnchorElement>(null);
  const introWrapRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  /* Below `lg` the hero fills the viewport (h-[100dvh]). A ~0.45 phone viewport
     can only be filled by this 0.75 portrait by cropping ~38% of its width —
     that part is arithmetic. What matters is WHERE that crop is taken from: the
     head spans x≈0.17-0.65 while the shoulders run nearly the full frame, so a
     centred crop clips the face and pushes it to ~35% of screen. Anchoring on
     the face takes the crop out of the empty shoulder instead, keeping the head
     whole and landing it at ~48% — visually centred. See PORTRAIT_FOCUS.

     That holds while the viewport is TALLER than the art's 3:4. Wider than
     that — landscape, a short window — and the crop flips to the vertical axis,
     where the bottom anchor would cut the head off instead. A second fork
     handles it; see PORTRAIT_FOCUS_SHORT.

     The breakpoint and the focal point both live in @/lib/heroPortrait, shared
     with LandingIntro: it fits its centre panel onto the rect this paints, so
     any drift between the two desyncs the seam at the handoff.

     Note this component no longer subscribes to the breakpoint at all. It used
     to hold a `useIsDesktop()` whose only job was picking the portrait's
     `fit`/`focus` props, which meant the fork was decided in React — one commit
     late, because that hook opens at `false` on a hydrating render. The fork is
     CSS now (`object-cover lg:object-contain`, and `--hero-portrait-object-position`
     in globals.css), so it is right in the first painted frame and there is
     nothing left here to re-render on. */

  useLayoutEffect(() => {
    let mounted = true;
    let handleReveal: (() => void) | null = null;
    let marqueeTicker: ((time: number, deltaTime: number) => void) | null = null;

    // Reset the reveal guard whenever the effect re-activates, so a later mount
    // is never left waiting on a guard a previous one set.
    //
    // This is cheap insurance rather than a live case: a 404 round-trip crosses
    // a document boundary in both directions (Next's router turns the non-200
    // RSC response into `location.assign`), so the Back that follows brings back
    // either a fresh document with fresh refs, or a bfcache restore in which this
    // effect does not re-run at all. Neither path can carry a stale `true` in.
    hasAnimatedRef.current = false;

    const ctx = gsap.context(() => {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const words = introRef.current?.querySelectorAll<HTMLSpanElement>(
        ".reveal-inner"
      );

      /*
       * Keep the marquee on the same GSAP lifecycle as the rest of the hero.
       * The old CSS animation started before the hero entrance had finished,
       * which made Priyanshu Roy feel detached from the other reveals.
       */
      // Positive speed drifts the track right (the wordmark reads
      // left-to-right); negative runs it right-to-left. The ticker steps in
      // px-per-frame, normalised against a 60fps baseline below.
      const MARQUEE_IDLE_SPEED = 2.2;
      let marqueeSpeed = MARQUEE_IDLE_SPEED;
      let targetMarqueeSpeed = MARQUEE_IDLE_SPEED;
      let marqueeX = 0;

      // A document-wide trigger purely as a velocity source. The hero's own
      // skew trigger below is scoped to `top top`/`bottom top`, so it goes
      // quiet once the hero scrolls away — this one stays live for the whole
      // page and keeps the reversal responsive wherever the user is.
      const marqueeVelocityTracker = ScrollTrigger.create({
        trigger: document.documentElement,
        start: 0,
        end: () => ScrollTrigger.maxScroll(window),
      });

      const updateMarqueeSpeed = (scrollVelocity: number) => {
        // Any scroll gesture — up or down — reverses the wordmark to
        // right-to-left, proportional to how hard the user is scrolling.
        // Releasing the scroll settles it back to its left-to-right drift.
        const speed = Math.abs(scrollVelocity);
        targetMarqueeSpeed = speed > 30
          ? -gsap.utils.clamp(0.9, 7.5, speed / 180)
          : MARQUEE_IDLE_SPEED;
      };

      marqueeTicker = (_time, deltaTime) => {
        const track = marqueeInnerRef.current;
        const firstCopy = track?.firstElementChild as HTMLElement | null;
        if (!track || !firstCopy) return;

        // Read velocity every frame rather than only from the hero's
        // ScrollTrigger.onUpdate: that trigger stops firing once the hero
        // scrolls past, which would freeze the marquee at whatever speed it
        // last saw. Polling here also lets it settle back to the idle drift
        // the moment the gesture ends.
        updateMarqueeSpeed(marqueeVelocityTracker.getVelocity());

        marqueeSpeed += (targetMarqueeSpeed - marqueeSpeed) * 0.12;
        marqueeX += marqueeSpeed * (deltaTime / 16.67);

        const copyWidth = firstCopy.offsetWidth;
        if (copyWidth > 0) {
          marqueeX = gsap.utils.wrap(-copyWidth, 0, marqueeX);
        }
        gsap.set(track, { x: marqueeX });
      };
      gsap.ticker.add(marqueeTicker);

      // The hero's full animated entrance is only meaningful once: on the very
      // first visit, right after the landing-intro overlay lifts. On any other
      // mount (a normal navigation or reload) the hero must stay VISIBLE — this
      // is a pre-paint layout effect, so hiding here would make work→home paint
      // an empty page before anything could animate it back. The soft-nav
      // entrance is a short fade applied *after* the settle, further down.
      //
      // This asks LandingIntro's own predicate rather than re-deriving the rule:
      // the two must agree exactly, because pre-hiding here while the intro
      // stands down would leave the hero waiting on an event that never fires.
      const playIntroEntrance = shouldPlayLandingIntro();

      // Harmless reset regardless of path.
      gsap.set(frameRef.current, { clearProps: "clipPath" });

      /* The portrait's own <img>, not its wrapper: the scroll parallax below
         tweens the wrapper's `y`, and a scrubbed tween would record a
         pre-hidden offset as its start value. */
      const portraitImg = portraitRef.current?.querySelector("img") ?? null;

      /* Nav items rise behind their own masks. A clip-path that tracks the
         translate (inset-bottom = yPercent) shows each item only inside its
         final box, so no wrapper markup is needed in TopNav. The blend lives
         on the <nav> itself, so clipping its children leaves it intact. */
      const navItems: Element[] = navRef.current
        ? Array.from(navRef.current.querySelectorAll(":scope > span, :scope li"))
        : [];
      // The mobile "let's talk" arrow rises the same way. Its <svg>, not the
      // link: the link carries its own difference blend.
      const arrowSvg = arrowRef.current?.querySelector("svg");
      if (arrowSvg) navItems.push(arrowSvg);

      if (playIntroEntrance) {
        /* ── Initial hidden states (first visit only) ──
           The intro is a cream loader that fades onto this same cream; every
           piece then lands with a masked rise — no fades (owner, 2026-11-21).
           The portrait rises out of the section's bottom edge (the section's
           overflow-hidden is its mask); the pill slides in from the
           viewport's left edge; heading words and marquee were already masked. */
        gsap.set(portraitImg, { yPercent: 100 });
        gsap.set(navItems, { yPercent: 100, clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(marqueeInnerRef.current, { yPercent: 110 });
        gsap.set(pillRef.current, { xPercent: -100 });
        gsap.set(glowRef.current, { scale: 0.9, opacity: 0 });
        gsap.set(words ?? [], { yPercent: 110, opacity: 1 });
      }

      const revealHero = (instant = reduceMotion) => {
        if (hasAnimatedRef.current) {
          return;
        }

        hasAnimatedRef.current = true;

        if (instant) {
          gsap.set(frameRef.current, { clipPath: "inset(0% 0% 0% 0%)" });
          gsap.set(navRef.current, { y: 0, opacity: 1 });
          gsap.set(portraitRef.current, { y: 0, scale: 1, opacity: 1 });
          gsap.set(portraitImg, { clearProps: "transform,opacity" });
          gsap.set(navItems, { clearProps: "transform,clipPath" });
          gsap.set(pillRef.current, { xPercent: 0 });
          gsap.set(marqueeRevealRef.current, { y: 0, opacity: 1 });
          gsap.set(pillRef.current, { x: 0, opacity: 1 });
          gsap.set(introWrapRef.current, { y: 0, opacity: 1 });
          gsap.set(glowRef.current, { scale: 1, opacity: 0.3 });
          return;
        }

        /* Plays while the landing intro's shutter is still lifting, UNDER it:
           the shutter uncovers these elements mid-entrance. They are NOT raised
           above the intro's stage any more (that used to be zIndex 12001 here):
           fading them in over the still-dark field read as a flicker. */
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        tl.to(
            glowRef.current,
            {
              scale: 1,
              opacity: 0.3,
              duration: 1.2,
              ease: "power2.out",
            },
            0
          )
          .to(
            portraitImg,
            {
              yPercent: 0,
              duration: 1.4,
              ease: "power4.out",
              clearProps: "transform",
            },
            0
          )
          .to(
            navItems,
            {
              yPercent: 0,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.0,
              ease: "power3.out",
              stagger: 0.05,
              clearProps: "transform,clipPath",
            },
            0.15
          )
          .to(
            marqueeInnerRef.current,
            { yPercent: 0, duration: 1.4, ease: "power3.out" },
            0.15
          )
          .to(
            pillRef.current,
            { xPercent: 0, duration: 1.0, ease: "power3.out" },
            0.25
          );

        if (words && words.length) {
          tl.to(
            words,
            {
              yPercent: 0,
              duration: 1.2,
              ease: "power3.out",
              stagger: 0.035,
            },
            0.2
          );
        }

        // The elevated zIndex above was only needed to stay above the
        // landing-intro stage during the handoff. Clear it once the handoff
        // has played rather than leaving a permanent inline stacking override
        // on the nav. (It used to also hide the JS cursor dot at zIndex 10050
        // under the pill; that cursor is native now and doesn't stack.)
        tl.set(
          [
            navRef.current,
            marqueeWrapRef.current,
            pillRef.current,
            introWrapRef.current,
          ],
          { clearProps: "zIndex" }
        );
      };

      if (playIntroEntrance) {
        // First visit: wait for the landing intro to finish, then animate in.
        handleReveal = () => {
          revealHero();
        };
        window.addEventListener(LANDING_INTRO_DONE_EVENT, handleReveal);
      } else {
        // Normal nav / reload / reduced motion. Content is already visible, so
        // this settles the final state; the short fade below is the entrance.
        revealHero(true);

        /* The page transition used to be this page's entrance on a soft nav —
           the clip-path reveal played over already-final content. With route
           changes now an instant swap, arriving from /work would simply pop.

           Deliberately NOT the intro timeline above: that one animates *from*
           hidden states only set on the first-visit path, and lifts elements to
           zIndex 12001 to clear the landing-intro stage. Running it here would
           tween from unset values and leave the hero above the custom cursor.
           A short, self-contained fade on the settled content instead.

           If a new page transition supplies its own entrance, delete this block
           — it is the one thing here that would double up. */
        if (!reduceMotion) {
          gsap.from(
            [
              navRef.current,
              introWrapRef.current,
              pillRef.current,
              marqueeWrapRef.current,
            ].filter(Boolean),
            {
              y: 18,
              /* Deliberately no `opacity: 0`. `gsap.from` writes its start
                 values synchronously on creation, and this runs in a pre-paint
                 layout effect — so fading from transparent meant the nav,
                 heading, pill and marquee were all blank in the FIRST painted
                 frame of the page. Together with the portrait (not in this
                 tween) that read as "everything vanished except a huge image".
                 A pure rise still reads as an arrival and can never blank the
                 page, however long the frame takes to land. */
              duration: 0.45,
              ease: "power2.out",
              stagger: 0.05,
              // Cleared so the inline styles never outlive the tween — the
              // scroll parallax below writes `y` on these same nodes.
              clearProps: "transform",
            }
          );
        }
      }

      /* ── Scroll-linked marquee skew ───────────────── */
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 0.8,
        onUpdate: (self) => {
          // Marquee speed is polled from the ticker; this trigger only skews.
          const skewVal = self.getVelocity() / -300;
          gsap.to(marqueeInnerRef.current, {
            skewX: gsap.utils.clamp(-4, 4, skewVal),
            duration: 0.3,
            ease: "power2.out",
            overwrite: true,
          });
        },
      });

      /* ── Scroll Parallax Effects ──────────────── */
      const parallaxTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // The marquee's rise is sized against the hero's own height so it reads
      // the same on a 700px phone and a 1000px desktop. The function value is
      // re-evaluated on every refresh via `invalidateOnRefresh` above.
      const heroH = () => sectionRef.current?.offsetHeight ?? window.innerHeight;

      parallaxTl
        .to(portraitRef.current, { y: 120, ease: "none" }, 0) // Portrait scrolls slightly slower (sinks a bit but gets clipped cleanly)
        .to(marqueeWrapRef.current, { y: () => -heroH() * 0.2, ease: "none" }, 0) // Marquee rises with the intro text and pill, fast enough to be seen
        .to(introWrapRef.current, { y: -40, ease: "none" }, 0) // Intro text scrolls slightly faster
        .to(pillRef.current, { y: -60, ease: "none" }, 0); // Pill scrolls faster

      /* ── Re-sync trigger geometry once webfonts settle ─── */
      if (typeof document !== "undefined" && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          // On a warm navigation this promise is already settled, so it lands as
          // a microtask inside the page reveal. The parallax below carries
          // `invalidateOnRefresh`, making the refresh a re-measure plus a re-run
          // of every function-based start/end — the reflow batch the reveal must
          // not share a frame with.
          if (mounted) coalescedRefresh();
        });
      }

    }, sectionRef);

    return () => {
      mounted = false;
      if (handleReveal) {
        window.removeEventListener(LANDING_INTRO_DONE_EVENT, handleReveal);
      }
      if (marqueeTicker) {
        gsap.ticker.remove(marqueeTicker);
      }
      ctx.revert();
    };
  }, []);

  return (
    <>
      <NoiseOverlay />

      <section
        ref={sectionRef}
        className="relative w-full bg-cream overflow-hidden h-[100dvh] min-h-[520px] lg:h-screen"
      >
        <div ref={frameRef} className="relative w-full bg-cream h-[100dvh] min-h-[520px] lg:h-full">
          {/* ── Ambient Depth Glow ───────────────────── */}
          <div
            ref={glowRef}
            aria-hidden
            className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[700px] max-h-[700px] rounded-full pointer-events-none z-[5] animate-glow-breathe"
            style={{
              background:
                "radial-gradient(circle, rgba(119,0,0,0.12) 0%, rgba(255,252,250,0) 70%)",
            }}
          />

          {/* ── Top Navbar ───────────────────────────── */}
          <TopNav
            ref={navRef}
            name={name}
            variant="hero"
            blend={navBlend}
            color={navColor}
          />

          {/* ── Portrait ─────────────────────────────── */}
          <div
            ref={portraitRef}
            {...{ [HERO_PORTRAIT_ATTR]: "" }}
            className="transition-hero-image absolute left-1/2 -translate-x-1/2 bottom-0 w-full lg:max-w-[calc(750px*var(--fluid-scale))] h-full z-10 pointer-events-none"
          >
            {/* The cover/contain fork is CSS, not React. Deriving it from
                `useIsDesktop()` meant one commit at its by-construction `false`
                — a scaled-up, focal-cropped portrait — before it corrected,
                which was visible on every soft navigation back to this page. */}
            <Image
              src={portraitSrc}
              alt={name}
              fill
              loading="eager"
              fetchPriority="high"
              /* No blur preview: this is the first image requested and the
                 desktop layout letterboxes it (object-contain), which the
                 preview, always drawn as cover, would not match. */
              noBlur
              sizes="(max-width: 1024px) 100vw, (max-width: 1440px) 750px, 975px"
              className="w-full h-full pointer-events-auto object-cover lg:object-contain"
              style={{
                objectPosition: "var(--hero-portrait-object-position, 50% 100%)",
              }}
            />
          </div>

          {/* ── Script Marquee ────────────────────────── */}
          <div
            ref={marqueeWrapRef}
            aria-hidden
            /* The track below repeats the name six times to loop seamlessly.
               `aria-hidden` keeps that out of the accessibility tree, but text
               extractors read the DOM regardless — so the homepage's first
               extracted words were the brand name six times over, ahead of the
               h1. `data-nosnippet` is the mechanism that actually applies to
               them: the block stays indexed and visible, but is excluded from
               snippets and AI-Overview snippet generation. */
            data-nosnippet
            /* `.hero-marquee` owns the vertical anchor (globals.css), alongside
               the `--hero-marquee-size` the track below reads. The two are
               coupled — the anchor's collision floor is computed from the block
               height the size produces — so they are kept together there rather
               than split across a class and an arbitrary value here. */
            className="hero-marquee pointer-events-none absolute left-0 w-full lg:-translate-y-1/2 z-20 mix-blend-difference"
          >
            <div ref={marqueeRevealRef} className="w-full overflow-hidden will-change-transform">
              <div
                ref={marqueeInnerRef}
                className="flex items-center w-fit whitespace-nowrap font-script text-white leading-[1.2] select-none py-2 lg:py-4 will-change-transform"
                /* See `--hero-marquee-size` in globals.css: it carries the
                   phone floor, the tablet-band cap and the viewport-height term
                   that keeps a short viewport from being handed desktop type. */
                style={{ fontSize: "var(--hero-marquee-size)" }}
              >
                <div className="flex items-center shrink-0">
                  <span>{marqueeText}</span>
                  <DashSeparator />
                  <span>{marqueeText}</span>
                  <DashSeparator />
                  <span>{marqueeText}</span>
                  <DashSeparator />
                </div>
                <div className="flex items-center shrink-0">
                  <span>{marqueeText}</span>
                  <DashSeparator />
                  <span>{marqueeText}</span>
                  <DashSeparator />
                  <span>{marqueeText}</span>
                  <DashSeparator />
                </div>
              </div>
            </div>
          </div>

          {/* ── "Open to projects" Pill ──────────────── */}
          <Link
            ref={pillRef}
            href="/contact"
            aria-label="Open to projects, let's talk"
            className="hidden lg:flex relative z-30 mt-[150px] sm:mt-[180px] lg:mt-0 lg:absolute lg:left-0 lg:top-[38%] group cursor-pointer w-fit"
          >
            <div className="flex items-center gap-[48px] bg-ink text-white rounded-r-full rounded-l-none w-fit -ml-8 pl-[80px] pr-[16px] h-[100px] transition-transform duration-[420ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:translate-x-4">
              <span className="text-[18px] sm:text-[20px] leading-[1.15] font-light">
                {pillLines.map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    {line}
                  </Fragment>
                ))}
              </span>
              <KineticLoader text={loaderText} />
            </div>
          </Link>

          {/* ── Mobile "Let's talk" arrow ─────────────── */}
          <Link
            ref={arrowRef}
            href="/contact"
            aria-label="Open to projects, let's talk"
            className="lg:hidden absolute z-30 right-0 bottom-8 sm:bottom-10 px-6 sm:px-8 text-white mix-blend-difference"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="28" height="28">
              <path d="M6 18L18 6M18 6H8M18 6V16" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </Link>

          {/* ── Intro Text Block ─────────────────────── */}
          <div
            ref={introWrapRef}
            className="absolute z-30 left-0 bottom-8 sm:bottom-10 px-6 sm:px-8 lg:px-0 lg:bottom-auto lg:left-[calc(50%+min(27vw,calc(375px*var(--fluid-scale))+14px))] lg:top-[38%] lg:w-[22vw] lg:max-w-[calc(300px*var(--fluid-scale))] mix-blend-difference lg:mix-blend-normal"
          >
            <div ref={introRef}>
              <h1
                className="text-hero-label leading-[1.15] text-white lg:text-ink"
                style={{
                  fontWeight: 400,
                  letterSpacing: "-0.01em"
                }}
              >
                {headingLines.map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    <Reveal>{line}</Reveal>
                  </Fragment>
                ))}
              </h1>
              <p className="hidden lg:block mt-3 text-hero-desc leading-[1.4] text-ink/80" style={{ fontWeight: 300 }}>
                {paragraphLines.map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    <Reveal>{line}</Reveal>
                  </Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
