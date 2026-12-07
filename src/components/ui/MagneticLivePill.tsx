"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Link from "@/components/transition/SmartLink";

/** How far the pill leans toward the pointer, as a share of its offset. */
const PULL = 0.45; // 0.3 → 0.45 (+50%, owner 2026-12-06)
/** Extra lean for the label + arrow, for a touch of parallax depth. */
const CONTENT_PULL = 0.225; // 0.15 → 0.225, kept in proportion

const Arrow = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="6" y1="18" x2="18" y2="6" />
    <polyline points="9 6 18 6 18 15" />
  </svg>
);

/**
 * The case study's "View live" pill: solid --cs-ink with --cs-bg text at rest
 * (the owner dropped the fill-on-hover disc on 2026-12-06). On a fine pointer
 * the pill leans toward the pointer and the arrow swaps out and back in; on
 * leave it springs home. Touch and reduced motion get the static pill.
 *
 * Inner nodes are found by `data-*` attribute, not per-node refs: the repo's
 * react-hooks lint rejects ref-callback factories.
 */
export default function MagneticLivePill({
  href,
  children,
  internal = false,
  className = "mt-8",
}: {
  href: string;
  children: React.ReactNode;
  /** An on-site link: same tab, through the site's page transition. */
  internal?: boolean;
  /** Spacing around the pill; defaults to the case-study hero's. */
  className?: string;
}) {
  const pillRef = useRef<HTMLAnchorElement>(null);
  const Anchor = internal ? Link : "a";

  useEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;
    const mq = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    if (!mq.matches) return;

    const content = pill.querySelector<HTMLElement>("[data-content]");
    const arrowOut = pill.querySelector<HTMLElement>("[data-arrow-out]");
    const arrowIn = pill.querySelector<HTMLElement>("[data-arrow-in]");
    if (!content || !arrowOut || !arrowIn) return;

    pill.dataset.magnetic = "";

    gsap.set(arrowIn, { xPercent: -100, yPercent: 100 });

    const pillX = gsap.quickTo(pill, "x", { duration: 0.4, ease: "power3.out" });
    const pillY = gsap.quickTo(pill, "y", { duration: 0.4, ease: "power3.out" });
    const contentX = gsap.quickTo(content, "x", { duration: 0.4, ease: "power3.out" });
    const contentY = gsap.quickTo(content, "y", { duration: 0.4, ease: "power3.out" });

    /** Pointer offset from the pill's resting centre. The rect includes the magnetic
     *  translate, so that is subtracted back out to avoid a feedback loop. */
    const locate = (e: PointerEvent) => {
      const rect = pill.getBoundingClientRect();
      const tx = Number(gsap.getProperty(pill, "x")) || 0;
      const ty = Number(gsap.getProperty(pill, "y")) || 0;
      const left = rect.left - tx;
      const top = rect.top - ty;
      return {
        dx: e.clientX - left - rect.width / 2,
        dy: e.clientY - top - rect.height / 2,
      };
    };

    const onEnter = () => {
      gsap.to(arrowOut, { xPercent: 100, yPercent: -100, duration: 0.35, ease: "power3.in" });
      gsap.fromTo(
        arrowIn,
        { xPercent: -100, yPercent: 100 },
        { xPercent: 0, yPercent: 0, duration: 0.45, delay: 0.12, ease: "power3.out" }
      );
    };

    const onMove = (e: PointerEvent) => {
      const { dx, dy } = locate(e);
      pillX(dx * PULL);
      pillY(dy * PULL);
      contentX(dx * CONTENT_PULL);
      contentY(dy * CONTENT_PULL);
    };

    const onLeave = () => {
      gsap.to([pill, content], { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
      gsap.to(arrowIn, { xPercent: 100, yPercent: -100, duration: 0.3, ease: "power3.in" });
      gsap.fromTo(
        arrowOut,
        { xPercent: -100, yPercent: 100 },
        { xPercent: 0, yPercent: 0, duration: 0.45, delay: 0.1, ease: "power3.out" }
      );
    };

    pill.addEventListener("pointerenter", onEnter);
    pill.addEventListener("pointermove", onMove);
    pill.addEventListener("pointerleave", onLeave);

    return () => {
      pill.removeEventListener("pointerenter", onEnter);
      pill.removeEventListener("pointermove", onMove);
      pill.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf([pill, content, arrowOut, arrowIn]);
      gsap.set([pill, content], { clearProps: "transform" });
      delete pill.dataset.magnetic;
    };
  }, []);

  return (
    <Anchor
      ref={pillRef}
      href={href}
      {...(internal ? {} : { target: "_blank", rel: "noreferrer" })}
      className={`live-pill relative ${className} inline-flex isolate overflow-hidden rounded-full border px-5 py-2.5 text-[0.875rem]`}
      style={{
        borderColor: "var(--cs-ink)",
        backgroundColor: "var(--cs-ink)",
        color: "var(--cs-bg)",
      }}
    >
      <span data-content className="live-pill__content inline-flex items-center gap-2">
        {children}
        <span className="relative inline-block h-4 w-4 overflow-hidden">
          <span data-arrow-out className="absolute inset-0">
            <Arrow />
          </span>
          <span data-arrow-in className="absolute inset-0">
            <Arrow />
          </span>
        </span>
      </span>
    </Anchor>
  );
}
