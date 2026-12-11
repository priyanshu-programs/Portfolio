"use client";

import Image from "@/components/ui/SiteImage";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import PageWrapper from "@/components/transition/PageWrapper";
import TopNav from "@/components/ui/TopNav";
import CaseStudyGallery from "@/components/work/CaseStudyGallery";
import NextProject from "@/components/work/NextProject";
import CoverSlider from "@/components/work/CoverSlider";
import { useSiteContent } from "@/components/ContentProvider";
import { caseStudyTheme } from "@/lib/color";
import { FLATTEN_CLASS } from "@/lib/caseStudyAdvance";
import ViewLiveCursor from "@/components/ui/ViewLiveCursor";
import Link from "@/components/transition/SmartLink";
import { withGlossary } from "@/components/work/GlossaryText";
import MagneticLivePill from "@/components/ui/MagneticLivePill";
import type { CaseStudyContent } from "@/lib/sanity/types";
import { caseStudyExtrasFor } from "@/components/work/extras";

const DEFAULT_NAME = "Priyanshu Roy";

/** Matches /work's text column so the two pages line up. */
const GUTTER = "clamp(1.5rem, 10vw, 12.5rem)";

/** Past ~2000px the gutter clamp is flat, so the content column is what keeps
 *  growing. Bounding it keeps the measure readable on wide displays; the
 *  surplus becomes margin. Must match /work's column cap. */
const COLUMN_MAX = "calc(1680px * var(--fluid-scale))";


export default function CaseStudy({ project }: { project: CaseStudyContent }) {
  const content = useSiteContent();
  const name = content?.settings?.name ?? DEFAULT_NAME;
  const theme = caseStudyTheme(
    project.pageBg,
    project.accent,
    project.textColor,
    project.navColor
  );

  const containerRef = useRef<HTMLElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);

  // Same intro idiom as /work: stagger .fade-in-up, clip-reveal .headline-line.
  useEffect(() => {
    // Arriving by the foot-of-page scroll gesture instead of a click. Under
    // FLATTEN_CLASS the swap is a short crossfade from a stage that already
    // mirrors this page's top, and scroll position already carries the reader
    // here, so an intro on top of that would pop into an already-settled
    // scroll — skip it and let the project arrive composed. It would also fight
    // the crossfade directly, animating opacity on content being faded through.
    // Nothing else is needed to undo the animation —
    // .fade-in-up and .headline-line have no resting opacity or transform in
    // the stylesheet, so untouched markup is already at what would have been
    // the tween's end state.
    //
    // Tested against the flatten flag rather than the `cs-cover` scroll lock:
    // both are set by the same call, but the lock is released on the route
    // change that mounts this component, which puts the probe a hair from an
    // ordering dependency. The flatten flag outlives the whole swap.
    const root = document.documentElement;
    if (root.classList.contains(FLATTEN_CLASS)) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".fade-in-up",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.1 }
      );
      gsap.fromTo(
        ".headline-line",
        { yPercent: 110 },
        { yPercent: 0, duration: 1.1, ease: "power4.out", delay: 0.1 }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // <main> is min-h-screen so it normally covers the page, but a rubber-band
  // overscroll can expose the root behind it. Owning the root colour here also
  // means NextProject's blend can hand off to the next page cleanly: whatever
  // it left behind is replaced when the incoming case study mounts.
  useEffect(() => {
    const root = document.documentElement;
    root.style.backgroundColor = theme.bg;
    return () => {
      root.style.removeProperty("background-color");
    };
  }, [theme.bg]);

  // Per-project custom sections (src/components/work/extras). Empty for most.
  const extras = caseStudyExtrasFor(project.slug);

  const hasOverview =
    Boolean(project.summary) ||
    Boolean(project.challenge?.length) ||
    Boolean(project.approach?.length);

  return (
    <PageWrapper>
      <main
        ref={containerRef}
        className="relative flex min-h-screen flex-col"
        style={
          {
            // Every child reads its colours from these, so one component set
            // works on any editor-chosen background.
            "--cs-bg": theme.bg,
            "--cs-ink": theme.ink,
            "--cs-accent": theme.accent,
            "--cs-line": theme.line,
            "--cs-muted": theme.muted,
            "--cs-nav-ink": theme.navInk,
            "--cs-gutter": GUTTER,
            // Desktop split of the rule strip and the overview (and of a custom
            // chapter rail, which reads it too), so their right columns line up.
            "--cs-cols": extras.columns ?? "minmax(0, 1fr) minmax(0, 1fr)",
            backgroundColor: "var(--cs-bg)",
            color: "var(--cs-ink)",
            // Only when the page ends on content. NextProject's own sneak-peek
            // card already supplies bottom spacing when a next project exists.
            paddingBottom: project.next
              ? undefined
              : "clamp(1.75rem, 4vw, 3.5rem)",
            // Softens the one ink flip that happens mid-blend when the next
            // project's background crosses the light/dark line. The background
            // itself is deliberately untransitioned — it's driven per frame by
            // NextProject, and easing it would lag the gesture.
            transition: "color 400ms ease",
          } as React.CSSProperties
        }
      >
        {/* Reads the custom property rather than theme.navInk directly so the
            per-frame next-project blend carries the nav with it. */}
        <TopNav
          name={name}
          variant="simple"
          className="fade-in-up"
          blend={false}
          color="var(--cs-nav-ink)"
        />

        <div
          className="mx-auto flex w-full flex-1 flex-col"
          style={{ paddingInline: "var(--cs-gutter)", maxWidth: COLUMN_MAX }}
        >
          {/* Title + service label */}
          <header className="pt-[clamp(3.5rem,8vw,6.5rem)] text-center">
            {/* The inner line carries 0.2em of bottom padding so descenders
                (the "j" in PujoGo) sit inside the clip mask at line-height
                0.95; the h1's matching negative margin keeps the spacing
                below unchanged. Padding the line, not the mask, keeps the
                yPercent: 110 start fully hidden, since the offset grows with it. */}
            <h1
              className="-mb-[0.2em] font-medium tracking-[-0.04em]"
              style={{ fontSize: "clamp(3.25rem, 11vw, calc(6.75rem * var(--fluid-scale)))", lineHeight: 0.95 }}
            >
              <span className="block overflow-hidden pb-2">
                <span className="headline-line block pb-[0.2em] will-change-transform">
                  {project.title}
                </span>
              </span>
            </h1>

            {project.services && (
              <div className="fade-in-up mt-[clamp(1.5rem,8vw,6.625rem)]">
                <span
                  className="block font-medium text-[0.866rem] uppercase opacity-60"
                  style={{ fontFamily: "var(--font-manrope-stack)" }}
                >
                  Service:
                </span>
                <span
                  className="mt-2 block font-medium text-[clamp(0.9375rem,1.4vw,calc(1.125rem*var(--fluid-scale)))] uppercase"
                  style={{ fontFamily: "var(--font-manrope-stack)" }}
                >
                  {project.services}
                </span>
              </div>
            )}
          </header>

          {/* Cover: a custom one from extras, else the slider when Cover Slides is
              filled, else the single image. */}
          {extras.cover ? (
            // A custom cover gets the same "View live" cursor and link as the
            // plain image cover when the project has a live site.
            project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`View ${project.title ?? "project"} live (opens in a new tab)`}
                className="fade-in-up relative mt-[clamp(1.25rem,1.5vw,1.375rem)] block"
              >
                <div ref={coverRef} className="relative cursor-none">
                  {extras.cover}
                  <ViewLiveCursor containerRef={coverRef} />
                </div>
              </a>
            ) : (
              <div className="fade-in-up relative mt-[clamp(1.25rem,1.5vw,1.375rem)]">
                {extras.cover}
              </div>
            )
          ) : project.coverSlides?.length ? (
            <CoverSlider
              slides={project.coverSlides}
              title={project.title}
              liveUrl={project.liveUrl}
            />
          ) : project.cover && (() => {
            const CoverContent = (
              <div
                ref={coverRef}
                className="relative aspect-[16/10] w-full overflow-hidden cursor-none"
                style={{ backgroundColor: "var(--cs-line)" }}
              >
                <Image
                  src={project.cover}
                  alt={project.title ? `${project.title} cover` : ""}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 80vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
                <ViewLiveCursor containerRef={coverRef} />
              </div>
            );

            return project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="fade-in-up relative mt-[clamp(1.25rem,1.5vw,1.375rem)] group block"
              >
                {CoverContent}
              </a>
            ) : (
              <div className="fade-in-up relative mt-[clamp(1.25rem,1.5vw,1.375rem)] group">
                {CoverContent}
              </div>
            );
          })()}

          {/* Rule strip */}
          <div
            className="fade-in-up mt-6 flex flex-wrap justify-between gap-y-2 lg:grid lg:[grid-template-columns:var(--cs-cols)] lg:gap-[clamp(2.5rem,5vw,5rem)] items-center border-t pt-[0.9rem] text-[0.9rem] uppercase tracking-normal"
            style={{ borderColor: "var(--cs-ink)", color: "var(--cs-ink)" }}
          >
            <span className="text-left font-medium" style={{ fontFamily: "var(--font-manrope-stack)" }}>{project.title}</span>
            {/* The year rides in this strip rather than the header because the
                strip already exists to carry metadata. It is the project's own
                `year`, not Sanity's `_updatedAt`: that field stamps the last
                document edit, so it would read as a fresh update every time a
                typo was fixed in the Studio. `_updatedAt` still feeds this
                page's JSON-LD `dateModified`, where that meaning is correct. */}
            {/* On lg the right column splits: year / Overview at its start, the
                credit pushed to the far edge. Below lg the credit wraps onto its
                own row (basis-full) so long titles never collide with it.
                `display: contents` lets the two spans join the mobile flex row
                directly while staying one grid cell on lg. */}
            <div className="contents lg:flex lg:items-center lg:justify-between lg:gap-6">
              <span className="text-right lg:text-left font-medium" style={{ fontFamily: "var(--font-manrope-stack)" }}>
                {project.year && (
                  <>
                    <time dateTime={project.year}>{project.year}</time>{" "}
                  </>
                )}
                / Overview
              </span>
              {/* Ties each case study back to the person (entity) page, so it
                  stays visible text with a real link: answer engines ask "who
                  designed vs who built", and hidden text would count for nothing.
                  Kept out of the hero on the owner's call (2026-12-06). */}
              <span className="basis-full lg:basis-auto text-left lg:text-right font-medium" style={{ fontFamily: "var(--font-manrope-stack)" }}>
                <span className="opacity-60">Designed &amp; built by </span>
                <Link href="/about" className="underline-offset-[0.2em] hover:underline">
                  {name}
                </Link>
              </span>
            </div>
          </div>

          {extras.afterCover}

          {/* Overview */}
          {hasOverview && (
            <section className="grid gap-[clamp(2.5rem,5vw,5rem)] pt-[clamp(3.5rem,7vw,7rem)] lg:[grid-template-columns:var(--cs-cols)]">
              <div>
                {project.summary && (
                  <h2
                    className="font-medium tracking-[-0.03em]"
                    style={{
                      fontSize: extras.summary?.fontSize ?? "clamp(1.75rem, 2.8vw, calc(2.6rem * var(--fluid-scale)))",
                      maxWidth: extras.summary?.maxWidth ?? "22ch",
                      lineHeight: extras.summary?.lineHeight ?? 1.15,
                    }}
                  >
                    {project.summary}
                  </h2>
                )}

                {project.liveUrl && (
                  <MagneticLivePill href={project.liveUrl}>View live</MagneticLivePill>
                )}
              </div>

              <div className="space-y-[clamp(2rem,3vw,3rem)]">
                {(
                  [
                    // Question form: answer engines match headings to the
                    // questions people ask about a project.
                    ["What was the challenge?", project.challenge],
                    ["How was it approached?", project.approach],
                  ] as const
                ).map(([label, paragraphs]) =>
                  paragraphs?.length ? (
                    <div key={label}>
                      <h3 className="text-[clamp(1.125rem,1.5vw,calc(1.375rem*var(--fluid-scale)))] font-medium tracking-[-0.01em]">
                        {label}
                      </h3>
                      <div className="mt-5 space-y-5">
                        {paragraphs.map((paragraph, i) => (
                          <p
                            key={i}
                            className="text-[clamp(0.9375rem,1.1vw,calc(1.0625rem*var(--fluid-scale)))] leading-[1.7]"
                            style={{ color: "var(--cs-muted)" }}
                          >
                            {withGlossary(paragraph)}
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : null
                )}
              </div>
            </section>
          )}

          {extras.afterOverview}

          <CaseStudyGallery
            items={project.gallery ?? []}
            heading={project.galleryHeading}
            subheading={project.gallerySubheading}
            bg={project.galleryBg}
          />

          {extras.afterGallery}
        </div>

        {/* Outside the gutter column: the reveal panel is pinned and has to
            span the full viewport, so it can't sit inside a padded wrapper. It
            reads --cs-gutter itself for the chrome that should stay aligned. */}
        {project.next && (
          <NextProject
            project={project.next}
            theme={theme}
            currentTitle={project.title}
          />
        )}
      </main>
    </PageWrapper>
  );
}
