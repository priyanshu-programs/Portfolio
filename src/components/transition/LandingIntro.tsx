"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { INTRO_ARMED_CLASS } from "@/lib/landingIntroArm";

declare global {
  interface Window {
    /** Set synchronously at the point a mount commits to running the
     *  sequence, so a re-run of the effect never restarts it. Cleared again
     *  only by a teardown that never saw a frame (dev StrictMode's phantom
     *  mount), so a soft navigation back to `/` does not replay — while a
     *  reload, being a fresh JS context, does. */
    __landingIntroPlayed?: boolean;
  }
}

/** Fires (on `window`) as the loader fades — or when the intro is skipped —
 *  so the hero plays its entrance onto the same cream. */
export const LANDING_INTRO_DONE_EVENT = "landing-intro:done";

/** Attribute on the hero's portrait wrapper. The intro waits for the image in
 *  it to decode, so the portrait is ready to land when the loader leaves. */
export const HERO_PORTRAIT_ATTR = "data-hero-portrait";

/**
 * Whether the intro sequence should run for this mount. Shared with the hero,
 * which pre-hides its content only when the intro is going to play and would
 * otherwise wait forever for an event that never fires.
 *
 * Plays on every genuine load of `/` — reload included — never under reduced
 * motion, and never on a soft navigation back to home. The navigation entry
 * catches /work → / (it still names /work); `__landingIntroPlayed` catches
 * / → /work → / in the same tab. A pure read: it never sets the flag.
 */
export function shouldPlayLandingIntro(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.location.pathname !== "/") return false;
  if (window.__landingIntroPlayed) return false;

  try {
    const [entry] = performance.getEntriesByType(
      "navigation"
    ) as PerformanceNavigationTiming[];
    if (entry) {
      if (entry.type !== "navigate" && entry.type !== "reload") return false;
      if (new URL(entry.name, window.location.origin).pathname !== "/") {
        return false;
      }
    }
  } catch {}

  return true;
}

/* ── The sequence ────────────────────────────────────────────────────────
   A cream stage (the hero's own background) with a small "( ◌ )" spinner and
   a percent counter under it. The spinner turns in CSS from the pre-paint
   frame; the counter climbs while the portrait decodes and the fonts land.
   At 100% the loader fades, the stage fades with it, and the hero's pieces —
   portrait, nav, heading, marquee, pill — land onto the same cream. No colour
   change and no wipe: the loader just leaves and the page arrives.
   (Owner's pick on 2026-11-21, after rejecting the "Greetings" word + dive
   and a portrait-window version.) */

/* ── Timing (ms) ─────────────────────────────────────────────────────── */

/** The counter never climbs faster than this (percent per second), so a warm
 *  cache still reads as a load rather than a flash of "100%". */
const COUNT_RATE = 110;
/** Give up waiting on the portrait / fonts after this. */
const LOAD_TIMEOUT_MS = 4000;
const HOLD_AT_100_MS = 180;
/** The spinner + counter fading out. */
const LOADER_OUT_MS = 380;
/** A beat of empty cream between the loader leaving and the hero landing.
 *  The stage is then removed outright — it is cream over a cream page whose
 *  pieces are all pre-hidden, so that is invisible — and the hero is cued.
 *  Cueing it while the stage was still fading put most of each masked rise
 *  behind a translucent cover, which read as a fade (owner, 2026-11-21). */
const EMPTY_BEAT_MS = 80;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/* ── Viewport lock (unchanged contract with globals.css) ─────────────── */

const SCROLL_KEYS = new Set([
  " ",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
]);
const preventScroll = (event: Event) => event.preventDefault();
const preventKeyScroll = (event: KeyboardEvent) => {
  if (SCROLL_KEYS.has(event.key)) event.preventDefault();
};

const lockViewport = () => {
  window.addEventListener("wheel", preventScroll, { passive: false });
  window.addEventListener("touchmove", preventScroll, { passive: false });
  window.addEventListener("keydown", preventKeyScroll);
  document.body.classList.add("is-transitioning");
};

const unlockViewport = () => {
  document.body.classList.remove("is-transitioning");
  window.removeEventListener("wheel", preventScroll);
  window.removeEventListener("touchmove", preventScroll);
  window.removeEventListener("keydown", preventKeyScroll);
};

type Phase = "load" | "exit" | "done";

export default function LandingIntro() {
  useEffect(() => {
    const announceDone = () => {
      window.dispatchEvent(new CustomEvent(LANDING_INTRO_DONE_EVENT));
    };
    const disarmCover = () => {
      document.documentElement.classList.remove(INTRO_ARMED_CLASS);
    };

    if (!shouldPlayLandingIntro()) {
      disarmCover();
      requestAnimationFrame(announceDone);
      return;
    }

    const stage = document.querySelector<HTMLElement>("[data-lt-stage]");
    const loader = stage?.querySelector<HTMLElement>("[data-lt-loader]");
    const count = stage?.querySelector<HTMLElement>("[data-lt-count]");
    const portrait = document.querySelector<HTMLImageElement>(
      `[${HERO_PORTRAIT_ATTR}] img`
    );

    if (!stage || !loader || !count) {
      disarmCover();
      requestAnimationFrame(announceDone);
      return;
    }

    window.__landingIntroPlayed = true;
    let cancelled = false;
    let sawFrame = false;
    let didAnnounce = false;
    let raf = 0;

    lockViewport();
    stage.style.visibility = "visible";
    stage.style.opacity = "1";
    stage.style.pointerEvents = "auto";
    // Inline styles now hold the cover; the pre-paint class can go.
    disarmCover();

    /* ── Readiness: the portrait decoded (so it can land without a decode
       hitch) and the webfonts in (the hero's type lands with it). ── */
    let portraitReady = !portrait;
    let fontsReady = !document.fonts;
    if (portrait) {
      const whenLoaded =
        portrait.complete && portrait.naturalWidth
          ? Promise.resolve()
          : new Promise<void>((res) => {
              portrait.addEventListener("load", () => res(), { once: true });
              portrait.addEventListener("error", () => res(), { once: true });
            });
      whenLoaded
        .then(() => portrait.decode?.())
        .catch(() => {})
        .then(() => {
          portraitReady = true;
        });
    }
    document.fonts?.ready.then(() => {
      fontsReady = true;
    });
    const timeout = window.setTimeout(() => {
      portraitReady = true;
      fontsReady = true;
    }, LOAD_TIMEOUT_MS);

    let phase: Phase = "load";
    let phaseStart = performance.now();
    let last = phaseStart;
    let hitFull = 0; // when the counter reached 100
    let shown = 0;

    const setPhase = (p: Phase, now: number) => {
      phase = p;
      phaseStart = now;
    };

    const finish = () => {
      if (cancelled) return;
      stage.style.visibility = "hidden";
      stage.style.opacity = "0";
      stage.style.pointerEvents = "none";
      unlockViewport();
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
        ScrollTrigger.refresh();
      });
    };

    const tick = (now: number) => {
      if (cancelled) return;
      sawFrame = true;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (phase === "load") {
        // Count toward 90 until everything is in, then on to 100.
        const target = portraitReady && fontsReady ? 100 : 90;
        shown = Math.min(target, shown + COUNT_RATE * dt);
        count.textContent = `${Math.floor(shown)}%`;

        if (shown >= 100) {
          if (!hitFull) hitFull = now;
          if (now - hitFull >= HOLD_AT_100_MS) setPhase("exit", now);
        }
      }

      if (phase === "exit") {
        const st = now - phaseStart;
        const l = easeOut(clamp(st / LOADER_OUT_MS, 0, 1));
        loader.style.opacity = String(1 - l);
        if (st >= LOADER_OUT_MS + EMPTY_BEAT_MS) {
          setPhase("done", now);
          finish();
          didAnnounce = true;
          announceDone();
          return;
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
      // Dev StrictMode's phantom pass never gets a frame: hand the claim back
      // so the real mount plays. A later teardown keeps it (no replay on a
      // soft navigation back to `/`).
      if (!sawFrame) window.__landingIntroPlayed = undefined;
      disarmCover();
      stage.style.visibility = "hidden";
      stage.style.opacity = "0";
      stage.style.pointerEvents = "none";
      unlockViewport();
      if (!didAnnounce && sawFrame) announceDone();
    };
  }, []);

  // `data-nosnippet` keeps the preloader's text out of search snippets.
  return (
    <div className="landing-intro-stage" data-lt-stage aria-hidden="true" data-nosnippet>
      {/* The hero's background, layer for layer (Hero.tsx is the reference):
          cream (the stage's own fill), the breathing warm glow with the same
          geometry and gradient, and the global grain. The hero's copies sit
          below this stage, so without these the loader read flatter than the
          page it hands over to. Same CSS animation, started at the same first
          paint, so the glow is in phase with the hero's at the swap. */}
      <div className="lt-glow animate-glow-breathe" />
      <div className="lt-loader" data-lt-loader>
        <div className="lt-spin-row">
          <span className="lt-paren">(</span>
          {/* The wrapper turns, not the <svg>: a fixed square box rotating
              about its own centre on the compositor, so the ring stays pinned. */}
          <span className="lt-spinner">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
          <span className="lt-paren">)</span>
        </div>
        <p className="lt-count" data-lt-count>
          0%
        </p>
      </div>
      {/* Same grain as Hero's NoiseOverlay (.noise-overlay), own filter id. */}
      <svg className="noise-overlay" aria-hidden="true">
        <filter id="lt-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#lt-noise)" />
      </svg>
    </div>
  );
}
