"use client";

/* eslint-disable @next/next/no-img-element -- the intro writes transforms to
   these images every frame and measures them for the ring→letter flight;
   next/image's wrapper and lazy machinery would only get in the way, and the
   assets are tiny pre-sized WebPs. */

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { INTRO_ARMED_CLASS } from "@/lib/landingIntroArm";
import { useSiteContent } from "@/components/ContentProvider";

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

/** Fires (on `window`) once the shutter has fully lifted — or when the intro is
 *  skipped — so the hero can play its entrance alongside the wipe. */
export const LANDING_INTRO_DONE_EVENT = "landing-intro:done";

/** Attribute on the hero's portrait wrapper. Kept as a public marker; the
 *  intro no longer reads it, but the hero still stamps it. */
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

/* ── Content ─────────────────────────────────────────────────────────── */

const WORD = "Greetings";

/** The site's own photography, as 240x320 tiles (3:4, the frame the site
 *  uses everywhere). Built from public/images/{preloader-*,menu-*,about-1}.
 *  The first WORD.length fly into letters; the rest only decorate the ring. */
const OBJECTS = Array.from({ length: 9 }, (_, i) => ({
  src: `/images/intro/tile-${i + 1}.webp`,
}));

/* ── Timing (ms) ─────────────────────────────────────────────────────── */

/** The counter never climbs faster than this (percent per second), so a warm
 *  cache still reads as a load rather than a flash of "100%". */
const COUNT_RATE = 85;
/** Give up on slow images after this and fly with whatever arrived. */
const LOAD_TIMEOUT_MS = 4000;
const HOLD_AT_100_MS = 260;
const FLY_STAGGER_MS = 75;
const FLY_MS = 820;
/** After an object lands, how long it sits before springing into its glyph. */
const LAND_REST_MS = 140;
/** How long the settled word waits (hover to reveal objects) before leaving. */
const PLAY_MS = 2200;
const EXIT_STAGGER_MS = 35;
const EXIT_MS = 650;
/** Shutter starts this long after the word begins lifting (overlapping it). */
const SHUTTER_OVERLAP_MS = 380;
const SHUTTER_MS = 1000;
/** Hero entrance cue, this far into the shutter (it plays under the veil). */
const HERO_CUE_MS = 250;

/* ── Spring + easing ─────────────────────────────────────────────────── */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
/** CSS-style cubic-bezier(x1, y1, x2, y2) as a function of t. */
const cubicBezier = (x1: number, y1: number, x2: number, y2: number) => {
  const bez = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Bisect for the t whose x matches; 20 steps is sub-pixel.
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2;
      if (bez(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return bez((lo + hi) / 2, y1, y2);
  };
};
/** The shutter: leaves without a dead start, lands on a long soft tail.
 *  (The old easeInOutQuart barely moved for its first ~0.3s, which read as a
 *  pause between the word leaving and the page arriving.) */
const easeShutter = cubicBezier(0.45, 0, 0.15, 1);

/** One spring step: v += ((target - a) * 240 - v * DAMPING) * dt; a += v * dt.
 *  DAMPING 26 is near-critical: it settles like the site's power3.out eases
 *  rather than bouncing (the original 19 overshot visibly).
 *  Sub-stepped at 1/120s so a long frame can't blow up explicit Euler. */
const DAMPING = 26;
const stepSpring = (s: { a: number; v: number; target: number }, dt: number) => {
  let left = dt;
  while (left > 0) {
    const h = Math.min(left, 1 / 120);
    s.v += ((s.target - s.a) * 240 - s.v * DAMPING) * h;
    s.a += s.v * h;
    left -= h;
  }
};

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

type Phase = "load" | "hold" | "fly" | "play" | "exit" | "shutter" | "done";

export default function LandingIntro() {
  const name = useSiteContent()?.settings?.name ?? "Priyanshu Roy";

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
    const veil = stage?.querySelector<HTMLElement>("[data-lt-veil]");
    const count = stage?.querySelector<HTMLElement>("[data-lt-count]");
    const word = stage?.querySelector<HTMLElement>("[data-lt-word]");
    const ringItems = Array.from(
      stage?.querySelectorAll<HTMLImageElement>("[data-lt-ring-item]") ?? []
    );
    const letterEls = Array.from(
      stage?.querySelectorAll<HTMLElement>("[data-lt-letter]") ?? []
    );

    if (!stage || !veil || !count || !word || !letterEls.length) {
      disarmCover();
      requestAnimationFrame(announceDone);
      return;
    }

    const letters = letterEls.map((el, i) => ({
      el,
      glyph: el.querySelector<HTMLElement>("[data-lt-glyph]")!,
      obj: el.querySelector<HTMLElement>("[data-lt-obj]")!,
      objIndex: i % OBJECTS.length,
      /* Spring state: 0 = letter, 1 = object. Starts as the object — the
         flight delivers it, then it springs back into the glyph. */
      s: { a: 1, v: 0, target: 1 },
      // Flight from the ring, measured at the moment it starts.
      fly: null as null | { dx: number; dy: number; s0: number; arc: number },
      flyStart: 0,
      landed: false,
      exitStart: 0,
    }));

    window.__landingIntroPlayed = true;
    let cancelled = false;
    let sawFrame = false;
    let didAnnounce = false;
    let raf = 0;

    lockViewport();
    stage.style.visibility = "visible";
    stage.style.opacity = "1";
    stage.style.pointerEvents = "auto";
    // Inline styles now hold the cover; the pre-paint class can go (its
    // failsafe timeout is shorter than this sequence).
    disarmCover();

    /* ── Loading: count images in, deal each into the ring as it lands ── */
    const loaded = ringItems.map(() => false);
    const deal = ringItems.map(() => ({ a: 0, v: 0, target: 0 }));
    const onLoad = (i: number) => () => {
      loaded[i] = true;
      deal[i].target = 1;
    };
    const listeners: Array<() => void> = [];
    ringItems.forEach((img, i) => {
      if (img.complete && img.naturalWidth) {
        onLoad(i)();
        return;
      }
      const done = onLoad(i);
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
      listeners.push(() => {
        img.removeEventListener("load", done);
        img.removeEventListener("error", done);
      });
    });
    const timeout = window.setTimeout(() => {
      loaded.fill(true);
      deal.forEach((d) => (d.target = 1));
    }, LOAD_TIMEOUT_MS);

    /* ── Pointer ──────────────────────────────────────────────────────── */
    let pointerX = -1e5;
    let pointerY = -1e5;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let phase: Phase = "load";
    let phaseStart = performance.now();
    let last = phaseStart;
    let shown = 0; // displayed percent
    let ringAngle = 0;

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

    const startFlight = (now: number) => {
      word.style.visibility = "visible";
      letters.forEach((L, i) => {
        L.flyStart = now + i * FLY_STAGGER_MS;
      });
    };

    /** Measure the ring slot and the letter's resting object box, so the
     *  object can start exactly where (and as big as) its ring item is. */
    const measureFlight = (L: (typeof letters)[number]) => {
      const ringEl = ringItems[L.objIndex];
      const from = ringEl.getBoundingClientRect();
      const box = L.el.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(L.el).fontSize) || 100;
      const toX = box.left + box.width / 2;
      const toY = box.top + box.height / 2;
      const dx = from.left + from.width / 2 - toX;
      const dy = from.top + from.height / 2 - toY;
      ringEl.style.visibility = "hidden";
      return {
        dx,
        dy,
        s0: from.width / em,
        // Lift proportional to the distance travelled, always upward.
        arc: Math.min(220, Math.hypot(dx, dy) * 0.35),
      };
    };

    const tick = (now: number) => {
      if (cancelled) return;
      sawFrame = true;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now - phaseStart;

      /* Ring: slow spin, each item dealt out on its own spring. */
      if (phase === "load" || phase === "hold" || phase === "fly") {
        ringAngle += dt * 0.25;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const radius = Math.min(vw * 0.3, vh * 0.3, 300);
        const n = ringItems.length;
        ringItems.forEach((img, i) => {
          const d = deal[i];
          stepSpring(d, dt);
          const ang = ringAngle + (i / n) * Math.PI * 2 - Math.PI / 2;
          const r = radius * d.a;
          img.style.transform = `translate(${Math.cos(ang) * r}px, ${
            Math.sin(ang) * r
          }px) rotate(${Math.sin(ang * 2 + i) * 4}deg) scale(${Math.max(0, d.a)})`;
        });
      }

      if (phase === "load") {
        const done = loaded.filter(Boolean).length;
        const target = (done / loaded.length) * 100;
        // Wall-clock, not accumulated dt: dropped frames must not stretch it.
        shown = Math.max(shown, Math.min(target, (t / 1000) * COUNT_RATE));
        count.textContent = `${Math.floor(shown)}%`;
        if (shown >= 100) {
          count.textContent = "100%";
          setPhase("hold", now);
        }
      } else if (phase === "hold") {
        if (t >= HOLD_AT_100_MS) {
          setPhase("fly", now);
          startFlight(now);
        }
      }

      if (phase === "fly" || phase === "hold") {
        // Counter fades as the objects leave; spare ring items shrink away.
        const k = phase === "fly" ? clamp(t / 300, 0, 1) : 0;
        count.style.opacity = String(1 - k);
        count.style.transform = `scale(${1 - 0.15 * k})`;
        if (phase === "fly") {
          for (let i = letters.length; i < ringItems.length; i++) {
            deal[i].target = 0;
          }
        }
      }

      /* Letters. */
      let allSettled = phase !== "load" && phase !== "hold";

      // Objects only show where the pointer hovers the word.
      const lensX = phase === "play" ? pointerX : -1e5;
      const lensY = phase === "play" ? pointerY : -1e5;

      letters.forEach((L, i) => {
        if (phase === "fly" && !L.landed) {
          if (now < L.flyStart) {
            // Waiting its turn: stay invisible (the ring item still shows).
            L.obj.style.transform = "scale(0)";
            L.glyph.style.transform = "scale(0)";
            allSettled = false;
            return;
          }
          if (!L.fly) L.fly = measureFlight(L);
          const p = clamp((now - L.flyStart) / FLY_MS, 0, 1);
          const e = easeInOutCubic(p);
          const { dx, dy, s0, arc } = L.fly;
          const x = lerp(dx, 0, e);
          const y = lerp(dy, 0, e) - arc * Math.sin(Math.PI * e);
          const sc = lerp(s0, 1, e);
          // Ends on the resting tilt the spring branch below writes at a = 1.
          const rot = lerp(i % 2 ? 6 : -6, Math.sin(i * 1.7) * 3, e);
          L.obj.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${sc})`;
          L.glyph.style.transform = "scale(0)";
          if (p >= 1) L.landed = true;
          allSettled = false;
          return;
        }

        if (phase === "fly" && L.landed && now >= L.flyStart + FLY_MS + LAND_REST_MS) {
          L.s.target = 0; // spring back into the letter, left to right
        }

        if (phase === "play") {
          const pt = t / 1000;
          // Lens: smoothstep of distance to the pointer, radius about 1em.
          const r = L.el.getBoundingClientRect();
          const em = r.height || 100;
          const dist = Math.hypot(r.left + r.width / 2 - lensX, r.top + r.height / 2 - lensY);
          const lens = (1 - smoothstep(em * 0.35, em * 1.05, dist)) * smoothstep(0, 0.3, pt);
          L.s.target = lens;
        }
        if (phase === "exit" || phase === "shutter") L.s.target = 0;

        stepSpring(L.s, dt);
        const a = L.s.a;
        if (Math.abs(L.s.v) > 0.02 || Math.abs(L.s.target - a) > 0.01) allSettled = false;

        let lift = 0;
        let fade = 1;
        if (phase === "exit" || phase === "shutter") {
          const p = clamp((now - L.exitStart) / EXIT_MS, 0, 1);
          // In-out, not ease-in: the letters glide off rather than snapping
          // away at the end.
          const e = easeInOutCubic(p);
          lift = e;
          fade = 1 - e;
        }

        const g = clamp(1 - a, 0, 1.3);
        L.glyph.style.transform = `translateY(${-lift * 0.9}em) scale(${g})`;
        L.glyph.style.opacity = String(fade);
        const tilt = Math.sin(i * 1.7) * 3 * a;
        // The near-critical spring creeps toward 0; snap the tail so a ~1%
        // tile doesn't sit inside the glyph as a speck.
        const objScale = a < 0.02 ? 0 : a;
        L.obj.style.transform = `translateY(${-lift * 0.9}em) rotate(${tilt}deg) scale(${objScale})`;
        L.obj.style.opacity = String(fade);
      });

      /* Phase transitions after the letters. */
      if (phase === "fly" && allSettled && letters.every((L) => L.landed)) {
        setPhase("play", now);
      } else if (phase === "play" && t >= PLAY_MS) {
        setPhase("exit", now);
        letters.forEach((L, i) => (L.exitStart = now + i * EXIT_STAGGER_MS));
      } else if (phase === "exit" && t >= SHUTTER_OVERLAP_MS) {
        // The shutter starts while the letters are still lifting, so there
        // is no dead beat between the word leaving and the page arriving.
        setPhase("shutter", now);
      }

      if (phase === "shutter") {
        /* Measured from phaseStart HERE, not with the `t` read at the top of
           the tick: on the frame that switches exit → shutter, `t` is still
           the time since the EXIT began, which threw the shutter most of the
           way up for one frame and flashed the homepage. */
        const st = now - phaseStart;
        const p = clamp(st / SHUTTER_MS, 0, 1);
        // Fixed decimals: tiny eased values otherwise print as "-1.3e-06".
        veil.style.transform = `translate3d(0, ${(-100 * easeShutter(p)).toFixed(3)}%, 0)`;
        /* The hero's entrance starts a beat into the lift and plays UNDER the
           veil (Hero no longer raises its elements above the stage), so the
           shutter uncovers them already moving instead of making them wait
           for the full lift. */
        if (!didAnnounce && st >= HERO_CUE_MS) {
          didAnnounce = true;
          announceDone();
        }
        if (p >= 1) {
          setPhase("done", now);
          finish();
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
      listeners.forEach((off) => off());
      window.removeEventListener("pointermove", onPointerMove);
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
      <div className="landing-intro-veil" data-lt-veil>
        <p className="lt-mark" data-lt-mark>
          © {name}
        </p>
      </div>

      <div className="lt-center">
        <div className="lt-ring">
          {OBJECTS.map((o) => (
            <img
              key={o.src}
              src={o.src}
              alt=""
              width={240}
              height={320}
              decoding="async"
              fetchPriority="high"
              className="lt-ring-item"
              data-lt-ring-item
              draggable={false}
            />
          ))}
        </div>
      </div>

      <div className="lt-center">
        <p className="lt-count" data-lt-count>
          0%
        </p>
      </div>

      <div className="lt-center">
        <div className="lt-word" data-lt-word>
          {WORD.split("").map((ch, i) => (
            <span key={i} className="lt-letter" data-lt-letter>
              <span className="lt-glyph" data-lt-glyph>
                {ch}
              </span>
              <img
                src={OBJECTS[i % OBJECTS.length].src}
                alt=""
                width={240}
                height={320}
                className="lt-obj"
                data-lt-obj
                draggable={false}
              />
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}
