"use client";

import Image from "@/components/ui/SiteImage";
import { useCallback, useEffect, useRef, useState } from "react";
import ViewLiveCursor from "@/components/ui/ViewLiveCursor";
import type { CoverSlide } from "@/lib/sanity/types";

/**
 * The case-study cover box when the editor has filled Cover Slides: images and
 * videos in a 16:10 box. With more than one slide, arrows sit in the page's
 * side gutters on desktop (inside the box on small screens, where the gutter
 * is too narrow to hold them).
 *
 * Image slides keep the old cover's behaviour: they link to the live site with
 * the VIEW LIVE cursor. Video slides don't, so their controls stay usable.
 */
export default function CoverSlider({
  slides,
  title,
  liveUrl,
}: {
  slides: CoverSlide[];
  title?: string;
  liveUrl?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const [index, setIndex] = useState(0);
  // Embedded players only load once their slide has been shown, so a cover
  // with several YouTube links doesn't pull every player in on page load.
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);

  const total = slides.length;
  const multiple = total > 1;

  const go = useCallback(
    (next: number) => {
      const target = ((next % total) + total) % total;
      setIndex(target);
      setVisited((prev) => (prev.has(target) ? prev : new Set(prev).add(target)));
    },
    [total]
  );

  // Pause any uploaded video that has slid out of view.
  useEffect(() => {
    slides.forEach((slide, i) => {
      if (i === index) return;
      videoRefs.current.get(slide.key)?.pause();
    });
  }, [index, slides]);

  const active = slides[index];
  const showLiveCursor = Boolean(liveUrl) && active?.kind === "image";

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!multiple) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    }
  };

  // Touch swipe. Mouse drags are left alone so clicks on the live link and
  // video controls behave normally.
  const onPointerDown = (e: React.PointerEvent) => {
    if (!multiple || e.pointerType !== "touch") return;
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go(dx < 0 ? index + 1 : index - 1);
    }
  };

  return (
    <div
      className="fade-in-up relative mt-[clamp(1.25rem,1.5vw,1.375rem)]"
      role={multiple ? "region" : undefined}
      aria-roledescription={multiple ? "carousel" : undefined}
      aria-label={multiple ? `${title ?? "Project"} media` : undefined}
      onKeyDown={onKeyDown}
    >
      {/* Arrows live here, outside the box's overflow clip, so on desktop they
          can sit out in the gutters. */}
      <div className="relative">
      <div
        ref={boxRef}
        className={`group relative aspect-[16/10] w-full overflow-hidden ${showLiveCursor ? "cursor-none" : ""}`}
        style={{ backgroundColor: "var(--cs-line)", touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        <div
          className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, i) => {
            const isActive = i === index;
            return (
              <div
                key={slide.key}
                className="relative h-full w-full shrink-0"
                aria-hidden={!isActive}
                // Keeps off-screen links, players and controls out of the tab order.
                inert={!isActive}
                role={multiple ? "group" : undefined}
                aria-roledescription={multiple ? "slide" : undefined}
                aria-label={multiple ? `${i + 1} of ${total}` : undefined}
              >
                {slide.kind === "image" ? (
                  <ImageSlide
                    slide={slide}
                    title={title}
                    liveUrl={liveUrl}
                    priority={i === 0}
                  />
                ) : slide.embed ? (
                  visited.has(i) && (
                    <iframe
                      src={slide.embed}
                      title={slide.alt ?? `${title ?? "Project"} video`}
                      className="absolute inset-0 h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      loading="lazy"
                    />
                  )
                ) : (
                  <video
                    ref={(node) => {
                      if (node) videoRefs.current.set(slide.key, node);
                      else videoRefs.current.delete(slide.key);
                    }}
                    src={slide.src}
                    poster={slide.poster}
                    controls
                    playsInline
                    preload={visited.has(i) ? "metadata" : "none"}
                    aria-label={slide.alt ?? `${title ?? "Project"} video`}
                    className="absolute inset-0 h-full w-full bg-black object-contain"
                  />
                )}
              </div>
            );
          })}
        </div>

        <ViewLiveCursor containerRef={boxRef} disabled={!showLiveCursor} />
      </div>

      {multiple && (
        <>
          <Arrow dir="prev" onClick={() => go(index - 1)} />
          <Arrow dir="next" onClick={() => go(index + 1)} />
        </>
      )}
      </div>

      {multiple && (
        <div className="mt-3 flex items-center justify-center gap-2" aria-hidden="true">
          {slides.map((slide, i) => (
            <button
              key={slide.key}
              type="button"
              tabIndex={-1}
              onClick={() => go(i)}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === index ? "1.5rem" : "0.375rem",
                backgroundColor: "var(--cs-ink)",
                opacity: i === index ? 0.9 : 0.3,
              }}
            />
          ))}
        </div>
      )}
      {multiple && (
        <span className="sr-only" aria-live="polite">
          {`Slide ${index + 1} of ${total}`}
        </span>
      )}
    </div>
  );
}

function ImageSlide({
  slide,
  title,
  liveUrl,
  priority,
}: {
  slide: Extract<CoverSlide, { kind: "image" }>;
  title?: string;
  liveUrl?: string;
  priority: boolean;
}) {
  const img = (
    <Image
      src={slide.image}
      alt={slide.alt ?? (title ? `${title} cover` : "")}
      fill
      priority={priority}
      sizes="(max-width: 768px) 100vw, 80vw"
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
    />
  );
  return liveUrl ? (
    <a href={liveUrl} target="_blank" rel="noreferrer" className="absolute inset-0 block">
      {img}
    </a>
  ) : (
    img
  );
}

/**
 * Desktop: centred in the side gutter, outside the box. Below md the gutter is
 * only ~1.5rem, so the arrows move inside the box edges on a filled disc.
 */
function Arrow({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  const prev = dir === "prev";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={prev ? "Previous slide" : "Next slide"}
      className={[
        "absolute top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full border transition-[transform,background-color,color] duration-300",
        "h-10 w-10 cursor-pointer md:h-[clamp(2.75rem,3.4vw,3.75rem)] md:w-[clamp(2.75rem,3.4vw,3.75rem)]",
        "max-md:bg-[var(--cs-bg)]/80 max-md:backdrop-blur-sm",
        "md:hover:bg-[var(--cs-ink)] md:hover:text-[var(--cs-bg)] active:scale-95",
        prev
          ? "left-3 md:left-[calc(var(--cs-gutter)/-2)] md:-translate-x-1/2"
          : "right-3 md:right-[calc(var(--cs-gutter)/-2)] md:translate-x-1/2",
      ].join(" ")}
      style={{ borderColor: "var(--cs-ink)", color: "var(--cs-ink)" }}
    >
      <svg viewBox="0 0 24 24" width="40%" height="40%" fill="none" stroke="currentColor" aria-hidden="true">
        <path
          d={prev ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
