"use client";

import Link from "@/components/transition/SmartLink";
import { coalescedRefresh } from "@/lib/scrollRefresh";
import { useState, type CSSProperties, type ReactNode } from "react";

/**
 * Home-page FAQ. Written for answer engines as much as for people:
 *
 * - each question is a real heading (h3) so it matches how people ask;
 * - each answer opens with a direct, self-contained sentence that names its
 *   subject ("Priyanshu Roy is…", "An AI operator is…"), then backs it with
 *   named examples — the pattern cited passages share;
 * - answers stay 40–80 words, with no hedging words.
 *
 * Positioning rules (owner, 2026-11-30): no city or country, title is
 * "AI Operator & Full Stack Developer", example work is A2 Studios and PujoGo.
 *
 * Answers stay in server HTML; the controlled panels animate their height.
 */

const MANROPE_LIGHT = { fontFamily: "var(--font-manrope-stack)", fontWeight: 300 } as const;
const MANROPE_MEDIUM = { fontFamily: "var(--font-manrope-stack)", fontWeight: 500 } as const;
const GUTTER = "clamp(1.5rem, 11.67vw, 13rem)";

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link
    href={href}
    className="underline decoration-[#858EA3] underline-offset-[0.2em] transition-colors hover:decoration-[#1D222E] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#1D222E]"
  >
    {children}
  </Link>
);

export type FaqItem = { q: string; a: ReactNode };

export const FAQS: FaqItem[] = [
  {
    q: "Who is Priyanshu Roy?",
    a: (
      <>
        Priyanshu Roy is an AI operator and full stack developer who designs and builds AI systems
        and custom software for businesses. I work with an in-house team and with clients
        worldwide. Recent work includes the website for{" "}
        <A href="/work/a2-studios">A2 Studios</A>, a creative studio, and the landing page for{" "}
        <A href="/work/pujogo">PujoGo</A>, a festival app. <A href="/about">More about me</A>.
      </>
    ),
  },
  {
    q: "What does an AI operator do?",
    a: (
      <>
        An AI operator designs, connects and runs AI systems inside a business&apos;s daily work. I
        find the repeat tasks that take up a team&apos;s hours, such as sorting enquiries, drafting
        replies or moving data between tools, and build AI workflows that handle them. Your team
        stays in charge and reviews what matters.
      </>
    ),
  },
  {
    q: "What services do you offer?",
    a: (
      <>
        I offer three services: AI automation, full stack engineering and design engineering. AI
        automation covers AI systems that take over repetitive work. Full stack engineering covers
        fast, scalable websites and web apps. Design engineering covers brand identity and
        interface design. <A href="/work/a2-studios">A2 Studios</A> and{" "}
        <A href="/work/pujogo">PujoGo</A> both hired me for design and development together.
      </>
    ),
  },
  {
    q: "Do you design and develop, or only one?",
    a: (
      <>
        Both. I work with an in-house team, so design and development happen under one roof and
        nothing gets lost in a hand-off. For <A href="/work/a2-studios">A2 Studios</A>, that meant a
        website built like a film trailer, with smooth scrolling, interactive cards and video. For{" "}
        <A href="/work/pujogo">PujoGo</A>, it meant a landing page ordered around one goal: getting
        the app installed before the festival ended.
      </>
    ),
  },
  {
    q: "How long does a project take?",
    a: (
      <>
        Most projects take one to six weeks from the first call to launch. A landing page takes
        about one week, brand and interface design two to three weeks, a full website or web app
        two to four weeks, and an AI automation two to six weeks, depending on how many tools it
        connects to. You get a timeline with milestones
        before work starts.
      </>
    ),
  },
  {
    q: "How much does a project cost?",
    a: (
      <>
        Projects start from $1,000. The final price is set after a Discovery Call, because a
        landing page and an AI automation are very different amounts of work. You get a fixed
        quote and a timeline before any work starts, so the price doesn&apos;t change halfway
        through.
      </>
    ),
  },
  {
    q: "What makes you different from other agencies and AI website builders?",
    a: (
      <>
        Most agencies build your website and stop there. I build the website and the AI systems
        behind it: AI automation, full stack engineering and design come from one in-house team,
        so the software and the automation are designed together from day one. A landing page
        launches in about a week and a full website in two to four. An AI website builder gives
        you a template on someone else&apos;s platform; I build custom software around how your
        business actually works, connected to the tools you already use.
      </>
    ),
  },
  {
    q: "Do you work with clients worldwide?",
    a: (
      <>
        Yes. I work remotely with clients worldwide. You can book a Discovery Call on Google Meet or
        send the project form from the <A href="/contact">contact page</A>, and I reply in writing
        with next steps.
      </>
    ),
  },
  {
    q: "How do I start a project?",
    a: (
      <>
        You start a project by sending the form on the <A href="/contact">contact page</A> or
        booking a Discovery Call. The form asks what you need solved, what success looks like and
        your budget. I use those answers to scope the project and reply with what I would build,
        how, and in what order.
      </>
    ),
  },
  {
    q: "Who owns the code and accounts after the project?",
    a: (
      <>
        You own the code, the design files, the domain and every account once the final payment is
        made. At handover you get all the logins and a walkthrough. During the project I work only
        in the tools the job needs, through accounts you control, and I remove my access when the
        project ends. I keep the right to reuse my own general tools and building blocks, and to
        show the finished work in my portfolio.
      </>
    ),
  },
];

/**
 * Defaults are the home page's questions and heading. /services passes its own
 * subset, so one accordion serves both pages.
 */
export default function Faq({
  items = FAQS,
  containerStyle,
  heading = (
    <>
      Questions <span className="text-[#858EA3]">you might ask.</span>
    </>
  ),
}: {
  items?: FaqItem[];
  containerStyle?: CSSProperties;
  heading?: ReactNode;
} = {}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      aria-labelledby="faq-heading"
      className="relative w-full bg-[#FFFCFA] pb-[clamp(64px,7vw,128px)] pt-[clamp(48px,5vw,96px)] text-[#1D222E]"
      style={{ paddingLeft: GUTTER, paddingRight: GUTTER, ...containerStyle }}
    >
      <h2
        id="faq-heading"
        className="text-[31px] leading-[1.3] tracking-[-0.01em] sm:text-[42px] lg:text-[clamp(28px,2.55vw,calc(48px*var(--fluid-scale)))]"
        style={MANROPE_MEDIUM}
      >
        {heading}
      </h2>

      <div className="mt-[clamp(28px,3vw,56px)] flex flex-col gap-[10px]">
        {items.map(({ q, a }, index) => (
          <div
            key={q}
            className="rounded-[8px] bg-[#ebebeb]"
          >
            {/* Heading wraps the button (WAI-ARIA accordion pattern): a heading
                inside a <button> is invalid HTML and loses its heading role,
                which is what answer engines match questions against. */}
            <h3 className="m-0">
            <button
              type="button"
              aria-expanded={openIndex === index}
              aria-controls={`faq-answer-${index}`}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-6 rounded-[8px] px-5 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D222E] sm:px-7 sm:py-6"
            >
              <span
                className="text-[clamp(16px,1.3vw,21px)] leading-[1.4] tracking-[-0.01em]"
                style={MANROPE_MEDIUM}
              >
                {q}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                className="h-[18px] w-[18px] shrink-0 text-[#85858a]"
              >
                <path d="M5 10h10" />
                <path d="M10 5v10" className={`transition-opacity duration-200 motion-reduce:transition-none ${openIndex === index ? "opacity-0" : "opacity-100"}`} />
              </svg>
            </button>
            </h3>
            <div
              id={`faq-answer-${index}`}
              aria-hidden={openIndex !== index}
              inert={openIndex !== index}
              onTransitionEnd={(event) => {
                if (event.target === event.currentTarget) coalescedRefresh();
              }}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${openIndex === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="min-h-0 overflow-hidden">
                <div
                  className="max-w-[82ch] px-5 pb-6 text-[clamp(15px,1.1vw,18px)] leading-[1.65] text-[#1D222E] sm:px-7"
                  style={MANROPE_LIGHT}
                >
                  {a}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
