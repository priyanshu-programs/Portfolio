"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./services.module.css";
import PageWrapper from "@/components/transition/PageWrapper";
import TopNav from "@/components/ui/TopNav";
import ServiceFigure from "@/components/ui/ServiceFigure";
import ProcessScene from "./ProcessScene";
import Faq, { FAQS } from "@/components/sections/Faq";
import WorkCta from "@/components/work/WorkCta";
import Link from "@/components/transition/SmartLink";
import { useSiteContent } from "@/components/ContentProvider";
import { resolveNavAppearance } from "@/lib/nav";
import { coalescedRefresh } from "@/lib/scrollRefresh";
import {
  PROCESS_STEPS,
  SERVICE_DETAILS,
  SERVICES_SUMMARY,
  STARTING_PRICE,
} from "@/lib/services";

const DEFAULT_NAME = "Priyanshu Roy";

gsap.registerPlugin(ScrollTrigger);

/* Same card colours as the home-page deck, so each drawing sits on the colour
   it already has there. */
const FIGURE_BG = ["#FFFCFA", "#13284b", "#1D222E"];
const FIGURE_INK = ["#13284b", "#FFFCFA", "#FFFCFA"];

/* The questions this page answers. They are the home-page FAQ's own entries,
   matched by question, so the wording can't fork. */
const SERVICE_FAQ_QUESTIONS = [
  "How much does a project cost?",
  "How long does a project take?",
  "How do I start a project?",
];

const CONTENT_SHELL_STYLE = {
  maxWidth: "calc(1680px * var(--fluid-scale))",
  paddingLeft: "clamp(1.5rem, 10vw, 12.5rem)",
  paddingRight: "clamp(1.5rem, 10vw, 12.5rem)",
} as const;

export default function ServicesPage() {
  const content = useSiteContent();
  const name = content?.settings?.name ?? DEFAULT_NAME;
  const { blend: navBlend, color: navColor } = resolveNavAppearance(
    content?.settings,
    false,
  );

  // Keep the CMS association and existing anchor IDs, then reverse the display
  // order for this page: automation, full stack, design.
  const services = SERVICE_DETAILS.map((detail, i) => {
    const card = content?.services?.cards?.[i];
    return {
      ...detail,
      id: `service-${i + 1}`,
      background: FIGURE_BG[i],
      ink: FIGURE_INK[i],
      title: (card?.title ?? detail.name).replace(/\s*\n\s*/g, " "),
      tagline: card?.copy?.trim(),
    };
  }).reverse();

  const faqItems = SERVICE_FAQ_QUESTIONS.map((q) =>
    FAQS.find((item) => item.q === q),
  ).filter((item) => item !== undefined);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    const ctx = gsap.context(() => {
      media.add({
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 900px)",
      }, (context) => {
        const { motion, desktop } = context.conditions!;
        if (!motion) return;
        const root = containerRef.current!;
        const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
        intro
          .fromTo(".headline-line", { yPercent: 115, rotate: 4 },
            { yPercent: 0, rotate: 0, duration: 1.35, stagger: 0.14 }, 0.15)
          .fromTo(".fade-in-up", { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 1 }, 0.6);

        if (desktop) {
          const stack = root.querySelector<HTMLElement>("[data-service-stack]")!;
          const panels = gsap.utils.toArray<HTMLElement>("[data-service]", stack);
          const [front, middle, back] = panels;
          gsap.set(middle, { y: 18, scale: 0.985 });
          gsap.set(back, { y: 36, scale: 0.97 });

          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: stack,
              start: "top 7%",
              end: "bottom 93%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
            .to(front, { yPercent: -120, rotationX: 14, scale: 1.08, duration: 1 }, 0)
            .to(middle, { y: 0, scale: 1, duration: 0.65 }, 0)
            .to(back, { y: 18, scale: 0.985, duration: 0.65 }, 0)
            .to(middle, { yPercent: -120, rotationX: 14, scale: 1.08, duration: 1 }, 1)
            .to(back, { y: 0, scale: 1, duration: 0.65 }, 1);
        }

        root.querySelectorAll<HTMLElement>("[data-editorial-reveal]").forEach((section) => {
          gsap.fromTo(section.querySelectorAll("[data-reveal-item]"), { y: 30, opacity: 0 }, {
            y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: "power3.out",
            scrollTrigger: { trigger: section, start: "top 85%", once: true },
          });
        });
      });
    }, containerRef);
    const cancelRefresh = coalescedRefresh();
    return () => { cancelRefresh(); media.revert(); ctx.revert(); };
  }, []);

  return (
    <PageWrapper>
      <main
        ref={containerRef}
        className={`${styles.page} relative flex min-h-screen flex-col bg-[#FFFCFA] text-[#1d1d1f]`}
      >
        <TopNav name={name} variant="simple" blend={navBlend} color={navColor} />

        <div
          className="mx-auto flex w-full flex-1 flex-col"
          style={CONTENT_SHELL_STYLE}
        >
          {/* Headline and the answer sentence answer engines quote. */}
          <section className={styles.hero}>
            <h1
              className="tracking-[-0.04em] font-medium text-[#1d1d1f]"
              style={{ fontSize: "clamp(3.9rem, 6.6vw, calc(7.2rem * var(--fluid-scale)))", lineHeight: 1.03 }}
            >
              <span className="block overflow-hidden pb-1">
                <span className="headline-line block will-change-transform">Services</span>
              </span>
            </h1>
            <p
              className={`${styles.heroSummary} fade-in-up text-[clamp(18px,1.6vw,26px)] leading-[1.45] text-[#1D222E]`}
              style={{ fontWeight: 300 }}
            >
              {SERVICES_SUMMARY}
            </p>
          </section>

          {/* A stacked deck: the front service lifts to reveal the next. */}
          <section data-service-stack aria-label="What I offer" className={styles.serviceStack}>
            <div className={styles.serviceDeck}>
            {services.map((service) => (
              <article
                key={service.name}
                id={service.id}
                data-service
                 data-tone={service.figure === "design" ? "light" : "dark"}
                className={styles.chapter}
                 style={{ backgroundColor: service.background, color: service.ink }}
              >
                <span data-chapter-rule className={styles.chapterRule} aria-hidden="true" />
                <div className={styles.visualColumn}>
                  <div data-figure-surface className={styles.figureSurface}>
                    <div data-figure-tilt className={styles.figureTilt}>
                      <div
                        className={styles.figurePlate}
                        style={{ backgroundColor: service.background, color: service.ink }}
                      >
                        <span className={styles.registration} aria-hidden="true">+</span>
                        <span className={styles.registrationEnd} aria-hidden="true">+</span>
                        <div data-figure-art className={styles.figureArt}>
                          <ServiceFigure kind={service.figure} background={service.background} className="h-full w-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.chapterCopy}>
                  <h2
                    className="font-medium tracking-[-0.03em]"
                    style={{ fontSize: "clamp(1.9rem, 3vw, calc(3.2rem * var(--fluid-scale)))", lineHeight: 1.1 }}
                  >
                    {service.title}
                  </h2>
                  {service.tagline && (
                    <p
                      className="mt-3 max-w-[48ch] text-[clamp(16px,1.25vw,20px)] leading-[1.5]"
                      style={{ fontWeight: 300 }}
                    >
                      {service.tagline}
                    </p>
                  )}

                  <dl
                    className="mt-[clamp(1.5rem,2.5vw,2.25rem)] grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-x-6 gap-y-4 text-[clamp(15px,1.1vw,18px)] leading-[1.55]"
                    style={{ fontWeight: 300 }}
                  >
                    <dt className="text-caption font-semibold uppercase tracking-[0.1em] pt-[0.3em]">You get</dt>
                    <dd className="m-0">{service.deliverable}</dd>
                    {service.example && (
                      <>
                        <dt className="text-caption font-semibold uppercase tracking-[0.1em] pt-[0.3em]">Example</dt>
                        <dd className="m-0">
                          <Link href={service.example.href} className={styles.chapterLink}>
                            {service.example.label}
                          </Link>
                        </dd>
                      </>
                    )}
                    <dt className="text-caption font-semibold uppercase tracking-[0.1em] pt-[0.3em]">Timeline</dt>
                    <dd className="m-0">{service.timeline}</dd>
                  </dl>
                </div>
              </article>
            ))}
            </div>
          </section>

          {/* Comparison table, styled like the home page's Recent work list. */}
          <section data-editorial-reveal className={`${styles.comparison} border-t border-[#e5e5e5] pt-[clamp(3rem,6vw,6rem)]`}>
            <h2
              data-reveal-item
              className="tracking-[-0.03em] text-[#1d1d1f]"
              style={{ fontSize: "clamp(1.6rem, 2.2vw, calc(2.4rem * var(--fluid-scale)))" }}
            >
              Compare <span className="text-[#a3a3a3]">at a glance.</span>
            </h2>
            <div className="mt-8 overflow-x-auto lg:mt-10">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="text-caption font-semibold uppercase tracking-[0.1em] text-[#8c8c8c]">
                    <th scope="col" className="border-b border-[#e5e5e5] pb-4 pr-4 font-semibold">Service</th>
                    <th scope="col" className="border-b border-[#e5e5e5] pb-4 pr-4 font-semibold">What you get</th>
                    <th scope="col" className="border-b border-[#e5e5e5] pb-4 font-semibold">Timeline</th>
                  </tr>
                </thead>
                <tbody className="text-[clamp(15px,1.1vw,18px)] leading-[1.5]" style={{ fontWeight: 300 }}>
                  {services.map((service) => (
                    <tr data-reveal-item key={service.name} className={`align-top ${styles.comparisonRow}`}>
                      <th scope="row" className="border-b border-[#e5e5e5] py-7 pr-4 text-[clamp(18px,1.5vw,24px)] font-medium tracking-[-0.02em] text-[#1d1d1f]">
                        {service.title}
                      </th>
                      <td className="border-b border-[#e5e5e5] py-7 pr-4 text-[#1D222E]">{service.summary}</td>
                      <td className="border-b border-[#e5e5e5] py-7 text-[#1D222E] tabular-nums">{service.timelineShort}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* How a project runs: a real sequence, so it is numbered. */}
          <section data-process className="pt-[clamp(4rem,8vw,8rem)] pb-[clamp(2rem,4vw,4rem)]">
            <h2
              className="tracking-[-0.03em] text-[#1d1d1f]"
              style={{ fontSize: "clamp(1.6rem, 2.2vw, calc(2.4rem * var(--fluid-scale)))" }}
            >
              How it <span className="text-[#a3a3a3]">works.</span>
            </h2>
            <ol data-process-steps className={styles.processSteps} role="list">
              {PROCESS_STEPS.map((step, i) => (
                <li data-process-step key={step.title} className={styles.processStep}>
                  <div className={styles.processVisual}>
                    <ProcessScene step={i} />
                  </div>
                  <div className={styles.processCopy}>
                    <p className={styles.processText}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-10 text-[clamp(16px,1.2vw,20px)] text-[#1D222E]" style={{ fontWeight: 400 }}>
              {STARTING_PRICE}{" "}
              <span className="text-[#858EA3]" style={{ fontWeight: 300 }}>
                The final price is fixed in your quote.
              </span>
            </p>
          </section>
        </div>

        <Faq
          items={faqItems}
          containerStyle={{ ...CONTENT_SHELL_STYLE, marginInline: "auto" }}
          heading={
            <>
              Questions <span className="text-[#858EA3]">about working together.</span>
            </>
          }
        />

        <WorkCta />
      </main>
    </PageWrapper>
  );
}
