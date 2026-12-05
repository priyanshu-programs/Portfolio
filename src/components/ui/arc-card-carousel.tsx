"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import { cn } from "@/lib/utils";

export interface ArcCardItem {
  image: string;
  title: string;
  meta?: string;
}

interface ArcCardCarouselProps {
  items: ArcCardItem[];
  enabled?: boolean;
  autoRotate?: boolean;
  arc?: number;
  cardSize?: number;
  cardRatio?: number;
  className?: string;
}

const wrap = (value: number, count: number) => ((value % count) + count) % count;

/** Three composited image layers, following the original ring's geometry.
 * No canvas, shader, texture atlas, entrance sequence, or per-frame React work. */
export default function ArcCardCarousel({
  items,
  enabled = true,
  autoRotate = true,
  arc = 1.05,
  cardSize = 0.38,
  cardRatio = 0.704,
  className,
}: ArcCardCarouselProps) {
  const rootRef = useRef<HTMLElement>(null);
  const position = useRef(Math.floor(items.length / 2));
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const id = useId();
  const count = items.length;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled || !count) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-arc-card]"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = root.clientWidth;
    let rotation = wrap(position.current, count);
    let target = rotation;
    let selected = -1;
    let hover = root.matches(":hover");
    let focused = root.contains(document.activeElement);
    let visible = false;
    let manual = false;
    let dragY: number | null = null;
    let frame = 0;
    let previous = 0;
    let snapTimer: ReturnType<typeof setTimeout> | undefined;

    const paint = () => {
      const cardWidth = width * cardSize;
      const cardHeight = cardWidth / cardRatio;
      const radius = width * arc;
      // Keep neighboring cards close enough to read as one continuous deck.
      const angleStep = cardHeight * 1.134 / radius;
      cards.forEach((card, i) => {
        const slot = wrap(i - rotation + count / 2, count) - count / 2;
        const angle = slot * angleStep;
        const x = (Math.cos(angle) - 1) * radius;
        const y = -Math.sin(angle) * radius;
        card.style.width = `${cardWidth}px`;
        card.style.height = `${cardHeight}px`;
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) rotate(${-angle}rad)`;
        // Hide the wrap beyond the upper/lower edge of the visible arc.
        card.style.opacity = String(count === 1 ? 1 : Math.min(1, (count / 2 - Math.abs(slot)) / .24));
      });
      position.current = wrap(rotation, count);
      const next = wrap(Math.round(rotation), count);
      if (next !== selected) { selected = next; setActive(next); }
    };

    const stop = () => { cancelAnimationFrame(frame); frame = 0; previous = 0; };
    const wake = () => {
      if (!frame && visible && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const tick = (now: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      if (now - previous < 1000 / 30) { frame = requestAnimationFrame(tick); return; }
      const dt = Math.min((now - previous) / 1000, .1);
      previous = now;
      if (manual) {
        rotation += (target - rotation) * (motion.matches ? 1 : 1 - Math.exp(-12 * dt));
        if (Math.abs(target - rotation) < .001) { rotation = target; manual = false; }
      } else if (autoRotate && !motion.matches && !hover && !focused && count > 1) {
        rotation += dt / 6;
        target = rotation;
      }
      paint();
      if (manual || (autoRotate && !motion.matches && !hover && !focused && count > 1)) {
        frame = requestAnimationFrame(tick);
      }
    };

    const pause = () => {
      clearTimeout(snapTimer);
      target = rotation;
      manual = false;
      stop();
    };
    const onEnter = () => { hover = true; pause(); };
    const onLeave = () => { hover = false; dragY = null; wake(); };
    const onFocus = () => { focused = true; pause(); };
    const onBlur = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return;
      focused = false;
      wake();
    };
    const moveTo = (next: number) => { target = next; manual = true; wake(); };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1);
      moveTo(target + delta * .0022);
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => moveTo(Math.round(target)), 260);
    };
    const onKey = (event: KeyboardEvent) => {
      const direction = ["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      clearTimeout(snapTimer);
      moveTo(Math.round(target) + direction);
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      pause();
      dragY = event.clientY;
      root.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (dragY === null) return;
      moveTo(target + (dragY - event.clientY) * .007);
      dragY = event.clientY;
    };
    const onUp = (event: PointerEvent) => {
      if (dragY === null) return;
      dragY = null;
      if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
      moveTo(Math.round(target));
    };
    const syncVisibility = () => { if (document.hidden) stop(); else wake(); };
    const onMotion = () => { pause(); paint(); wake(); };
    const resize = new ResizeObserver(() => { width = root.clientWidth; paint(); });
    resize.observe(root);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake(); else stop();
    });
    intersection.observe(root);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("focusout", onBlur);
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("keydown", onKey);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    document.addEventListener("visibilitychange", syncVisibility);
    motion.addEventListener("change", onMotion);

    return () => {
      stop();
      clearTimeout(snapTimer);
      resize.disconnect();
      intersection.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("focusout", onBlur);
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("keydown", onKey);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      document.removeEventListener("visibilitychange", syncVisibility);
      motion.removeEventListener("change", onMotion);
    };
  }, [enabled, autoRotate, arc, cardSize, cardRatio, count]);

  return (
    <section ref={rootRef} aria-label="Services preview" aria-roledescription="carousel" tabIndex={enabled ? 0 : -1}
      className={cn("relative h-full w-full cursor-grab touch-pan-x overflow-hidden text-[#1D222E] outline-none select-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current active:cursor-grabbing", className)}>
      <ul className="absolute inset-0 m-0 list-none p-0" aria-label="Services">
        {items.map((entry, i) => (
          <li key={entry.image} data-arc-card id={`${id}-${i}`} aria-current={i === active ? "true" : undefined}
            className="absolute left-1/2 top-1/2 overflow-hidden rounded-lg bg-white shadow-[0_8px_24px_-12px_#1D222E30]"
            style={{ width: `${cardSize * 100}%`, aspectRatio: cardRatio, transform: "translate(-50%, -50%)", opacity: i === Math.floor(count / 2) ? 1 : 0 }}>
            <Image src={entry.image} alt={entry.title} fill sizes="(min-width: 768px) 18vw, 1px" draggable={false} className="object-cover" />
          </li>
        ))}
      </ul>
    </section>
  );
}
