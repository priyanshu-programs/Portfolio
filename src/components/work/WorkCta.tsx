"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "@/components/transition/SmartLink";
import { useSiteContent } from "@/components/ContentProvider";

gsap.registerPlugin(ScrollTrigger);

const LINES = [["Want", "yours"], ["to", "be"], ["next?"]];
const AVAILABILITY = "Available for new projects";

const COLUMNS = 3;
const PER_GROUP = 4;
/** Identical copies per column, so a 100% shift of each loops seamlessly. */
const GROUPS = 4;

/**
 * The sign-off under the /work project index and the /about page, and on the home page below `lg`
 * where CtaCollage isn't mounted. A full-screen wall of project
 * imagery closes into a stadium-shaped link as the section is scrolled through,
 * while the wall's columns drift in opposite directions.
 *
 * The resting markup is the finished pill, which is what reduced motion gets.
 */
export default function WorkCta() {
  const content = useSiteContent();
  const sectionRef = useRef<HTMLElement>(null);

  // Project shots first, then the home collage to fill out the wall. Sanity
  // only: with no images the pill is plain black.
  const images = [
    ...new Set(
      [
        ...(content?.workProjects ?? []).flatMap((p) => [
          p.hoverImage,
          p.thumbnail,
        ]),
        ...(content?.cta?.collage ?? []),
      ].filter((src): src is string => Boolean(src))
    ),
  ];
  const hasImages = images.length > 0;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const phone = () => window.matchMedia("(max-width: 767px)").matches;
      const vw = (n: number) => (window.innerWidth * n) / 100;

      // Set outside the timeline as well: a refresh invalidates it, and staggered
      // words whose turn hasn't come would otherwise sit at their resting place.
      gsap.set(".work-cta-word", { yPercent: 100, opacity: 0 });

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(
          ".work-cta-pill",
          {
            width: () => section.offsetWidth,
            height: () => section.offsetHeight / 2,
            borderRadius: 0,
          },
          {
            width: () => vw(phone() ? 80 : 50),
            height: () => vw(phone() ? 30 : 20),
            borderRadius: () => vw(25),
            duration: 0.25,
          },
          0
        )
        .fromTo(".work-cta-shade", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0)
        .fromTo(".work-cta-label", { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0)
        .fromTo(
          ".work-cta-word",
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.15, stagger: 0.02 },
          0
        )
        .fromTo(".work-cta-note", { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.17);

      const drift = gsap.utils.toArray<HTMLElement>(".work-cta-column").map(
        (column, i) =>
          gsap.to(column.children, {
            yPercent: i % 2 ? -100 : 100,
            duration: 20,
            ease: "none",
            repeat: -1,
            paused: true,
          })
      );
      // The loop only runs while the wall can be seen.
      const visible = new IntersectionObserver(([entry]) => {
        drift.forEach((tween) => tween.paused(!entry.isIntersecting));
      });
      visible.observe(section);

      // The filters and list/grid toggle above change the page height, which
      // would leave the trigger's cached start and end stale.
      let frame = 0;
      const resized = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      resized.observe(document.body);

      return () => {
        visible.disconnect();
        resized.disconnect();
        cancelAnimationFrame(frame);
      };
    });

    return () => mm.revert();
  }, [hasImages]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="work-cta-heading"
      className="relative w-full motion-safe:h-[200svh]"
    >
      <div className="relative flex h-svh w-full items-center justify-center overflow-hidden motion-safe:sticky motion-safe:top-0">
        <Link
          href="/contact"
          className="work-cta-pill relative isolate flex h-[30vw] w-[80vw] shrink-0 transform-gpu items-center justify-center overflow-hidden rounded-[25vw] bg-black md:h-[20vw] md:w-[50vw]"
        >
          {hasImages && (
            <span
              aria-hidden="true"
              className="absolute flex w-[170%] -rotate-[15deg] bg-black md:w-[120%]"
            >
              {Array.from({ length: COLUMNS }, (_, column) => (
                <span
                  key={column}
                  className="work-cta-column flex min-w-0 flex-1 flex-col items-center justify-center px-1"
                >
                  {Array.from({ length: GROUPS }, (_, group) => (
                    <span key={group} className="grid w-full shrink-0 gap-2 pb-2">
                      {Array.from({ length: PER_GROUP }, (_, row) => (
                        <span
                          key={row}
                          className="relative block aspect-[500/284] w-full"
                        >
                          <Image
                            src={images[(column * PER_GROUP + row) % images.length]}
                            alt=""
                            fill
                            sizes="(max-width: 767px) 60vw, 40vw"
                            className="object-cover"
                          />
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          )}
          <span aria-hidden="true" className="work-cta-shade absolute inset-0 bg-[#0008]" />

          <h2
            id="work-cta-heading"
            className="work-cta-label absolute w-[80vw] text-center text-[5vw] font-bold uppercase leading-none text-white md:w-[50vw]"
          >
            {/* `{" "}` keeps the words from concatenating in textContent. */}
            {LINES.map((words) => (
              <span key={words.join(" ")} className="block">
                {words.map((word) => (
                  <span key={word}>
                    <span className="inline-block overflow-clip align-bottom">
                      <span className="work-cta-word inline-block">{word}</span>
                    </span>{" "}
                  </span>
                ))}
              </span>
            ))}
          </h2>
          <span className="sr-only">Start a project</span>
        </Link>

        <p className="work-cta-note absolute top-[calc(50%+15vw+14px)] flex items-center gap-2 text-center text-[0.875rem] font-medium uppercase tracking-tight text-[#5c5c5c] md:top-[calc(50%+10vw+14px)]">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#22e58b]" />
          {AVAILABILITY}
        </p>
      </div>
    </section>
  );
}
