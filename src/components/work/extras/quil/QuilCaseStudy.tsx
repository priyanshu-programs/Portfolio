"use client";

/**
 * Quil's own case-study sections, mounted by CaseStudy.tsx through the slug
 * registry in ../index.tsx. Copy lives here, not in Sanity: these sections are
 * the custom format for one product, and their layout depends on the wording.
 *
 * Every claim is taken from Quil's README. Client names in the mock screens
 * are the README's own placeholder ("Acme Corp"), never a real client.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "@/components/transition/SmartLink";
import { ShaderBackground } from "@/components/ui/ShaderBackground";
import { cardShaderFor } from "@/lib/cardShaders";
import s from "./QuilCaseStudy.module.css";

gsap.registerPlugin(ScrollTrigger);

const GITHUB_URL = "https://github.com/priyanshu-programs/Quil";

/** Fades `[data-reveal]` children up as they scroll in. From-tweens only, so
 *  the markup is already in its final state if script never runs. */
function useReveal(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.batch(root.querySelectorAll("[data-reveal]"), {
        start: "top 88%",
        once: true,
        onEnter: (els) =>
          gsap.from(els, {
            y: 28,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.08,
          }),
      });
    }, root);
    return () => ctx.revert();
  }, [ref]);
}

function SectionHead({ label, heading }: { label: string; heading: string }) {
  return (
    <div data-reveal>
      <span className={s.label}>{label}</span>
      <h2 className={s.heading}>{heading}</h2>
    </div>
  );
}

/* ── 2. The pipeline ───────────────────────────────────────────── */

type Stage = { title: string; body: string; gate?: boolean; file: string };

const STAGES: Stage[] = [
  {
    title: "Paste the call",
    body: "Drop in the transcript. Quil works out which client it belongs to, and nothing is filed until you confirm.",
    file: "_inbox / call-transcript.md",
  },
  {
    title: "Check the brief",
    body: "It writes a short brief of what the client wants this time. You correct it or say yes.",
    file: "acme-corp / brief.md",
  },
  {
    title: "Answer, then read",
    body: "For each document it reads your own template, asks only what your files can't answer, then drafts the whole text.",
    file: "proposal / draft-v1.md",
  },
  {
    title: "Approve the text",
    body: "Saying approve locks the wording. There's still no PDF at this point.",
    gate: true,
    file: "proposal / approved.md",
  },
  {
    title: "Ask for the PDF",
    body: "Printing is its own request. It refuses without an approved draft, or if a single blank is left.",
    gate: true,
    file: "Proposal — Acme Corp.pdf",
  },
];

/** The mock screen for one stage. Plain markup, no images, so it stays sharp. */
function StagePane({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <>
          <p><span className={s.muted}>Rahul:</span> We&apos;d want the new site live before March.</p>
          <p><span className={s.muted}>You:</span> Doable. Half up front, half at launch.</p>
          <p><span className={s.muted}>Rahul:</span> Works for us. Send it over.</p>
          <span className={s.chip}>Looks like: Acme Corp · confirm?</span>
        </>
      );
    case 1:
      return (
        <>
          <div className={s.row}><span className={s.muted}>Client</span><span>Acme Corp</span></div>
          <div className={s.row}><span className={s.muted}>Job</span><span>Website build</span></div>
          <div className={s.row}><span className={s.muted}>Deadline</span><span>Before March</span></div>
          <div className={s.row}><span className={s.muted}>Billing</span><span>50 / 50</span></div>
          <div className={s.row}><span className={s.muted}>Start date</span><span className={s.ask}>[ASK]</span></div>
        </>
      );
    case 2:
      return (
        <>
          <p className={s.gold}>Proposal for Acme Corp</p>
          <div className={s.bar} style={{ width: "92%" }} />
          <div className={s.bar} style={{ width: "78%" }} />
          <p>Work starts on <span className={s.ask}>[ASK: start date?]</span></p>
          <div className={s.bar} style={{ width: "86%" }} />
          <div className={s.bar} style={{ width: "60%" }} />
        </>
      );
    case 3:
      return (
        <>
          <p className={s.gold}>✓ Text approved and locked</p>
          <div className={s.bar} style={{ width: "88%" }} />
          <div className={s.bar} style={{ width: "72%" }} />
          <div className={s.bar} style={{ width: "80%" }} />
          <p className={s.muted}>No PDF yet. Ask for one when you&apos;re ready.</p>
        </>
      );
    default:
      return (
        <div className={s.page}>
          <div className={s.pageHead}><span>Your Studio</span><span>Proposal</span></div>
          <p style={{ marginTop: "0.5rem", fontWeight: 600 }}>Acme Corp — Website build</p>
          <div className={s.pageBar} style={{ width: "90%" }} />
          <div className={s.pageBar} style={{ width: "76%" }} />
          <div className={s.pageBar} style={{ width: "84%" }} />
          <div className={s.pageBar} style={{ width: "58%" }} />
          <p style={{ marginTop: "0.6rem", textAlign: "right", fontWeight: 600 }}>Total · in your currency</p>
        </div>
      );
  }
}

function StageWindow({ index, active }: { index: number; active?: boolean }) {
  return (
    <div className={s.pane} data-pane={index} data-active={active ? "" : undefined}>
      <StagePane index={index} />
    </div>
  );
}

export function QuilPipeline() {
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const preset = cardShaderFor("quil");
  useReveal(ref);

  useEffect(() => {
    const list = listRef.current;
    const root = ref.current;
    if (!list || !root) return;

    const stages = Array.from(list.querySelectorAll<HTMLElement>("[data-stage]"));
    const panes = Array.from(root.querySelectorAll<HTMLElement>("[data-screen] [data-pane]"));
    const fill = list.querySelector<HTMLElement>("[data-rail-fill]");
    const fileLabel = root.querySelector<HTMLElement>("[data-screen-file]");
    let current = -1;

    const show = (progress: number) => {
      if (fill) fill.style.transform = `scaleY(${progress})`;
      const index = Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length));
      if (index === current) return;
      current = index;
      stages.forEach((el, i) => el.toggleAttribute("data-reached", i <= index));
      panes.forEach((el, i) => el.toggleAttribute("data-active", i === index));
      if (fileLabel) fileLabel.textContent = STAGES[index].file;
    };

    show(0);
    const trigger = ScrollTrigger.create({
      trigger: list,
      start: "top 55%",
      end: "bottom 55%",
      onUpdate: (self) => show(self.progress),
      onRefresh: (self) => show(self.progress),
    });
    return () => trigger.kill();
  }, []);

  return (
    <section ref={ref} className={s.section} aria-labelledby="quil-pipeline">
      <div data-reveal>
        <span className={s.label}>The pipeline</span>
        <h2 id="quil-pipeline" className={s.heading}>
          From the call to a PDF, with two sign-offs on the way.
        </h2>
      </div>

      <div className={s.pipelineGrid}>
        <div ref={listRef} className={s.stages}>
          <span className={s.rail} aria-hidden="true" />
          <span className={s.railFill} data-rail-fill aria-hidden="true" />
          <ol className={s.stageList}>
          {STAGES.map((stage, i) => (
            <li key={stage.title} className={s.stage} data-stage>
              <span className={s.dot} aria-hidden="true">{i + 1}</span>
              <h3 className={s.stageTitle}>
                {stage.title}
                {stage.gate && <span className={s.gate}>You sign off</span>}
              </h3>
              <p className={`${s.body} ${s.stageBody}`}>{stage.body}</p>

              {/* Mobile: each stage carries its own screen. */}
              <div className={`${s.frame} ${s.inlineFrame}`} aria-hidden="true">
                <div className={s.window}>
                  <div className={s.windowBar}><i /><i /><i /><span>{stage.file}</span></div>
                  <div className={s.pane}><StagePane index={i} /></div>
                </div>
              </div>
            </li>
          ))}
          </ol>
        </div>

        {/* Desktop: one sticky screen that follows the rail. */}
        <div className={s.stageScreen} aria-hidden="true">
          <div className={s.frame} data-screen>
            {preset && <ShaderBackground preset={preset} className="absolute inset-0" />}
            <div className={s.window}>
              <div className={s.windowBar}>
                <i /><i /><i /><span data-screen-file>{STAGES[0].file}</span>
              </div>
              {STAGES.map((stage, i) => (
                <StageWindow key={stage.title} index={i} active={i === 0} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── 3. Decisions ──────────────────────────────────────────────── */

const DECISIONS = [
  {
    title: "Folders, not an app",
    chose: "A folder any AI coding agent can run: Claude Code, Codex, Gemini, Cursor. Plain Markdown holds the rules, clients and drafts.",
    rejected: "A web app with a database and a login.",
    tradeoff: "No hosting, no running cost, and client data stays on your machine. It suits people comfortable with an AI agent, not someone after a sign-up button.",
  },
  {
    title: "Code for the strict parts",
    chose: "Small scripts for anything that must never go wrong: matching a client, opening a job, invoice numbers, printing. The agent only writes.",
    rejected: "Letting the agent do everything, which was faster to build.",
    tradeoff: "More setup, but the risky steps refuse mistakes instead of trusting a model to get them right.",
  },
  {
    title: "Approve is not print",
    chose: "Approving locks the text. The PDF is a separate request, and the print script checks for an approved draft first.",
    rejected: "One button that drafts and prints in a single go.",
    tradeoff: "One extra step, and a PDF that reaches a client is always a deliberate choice.",
  },
];

export function QuilDecisions() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section ref={ref} className={s.section}>
      <SectionHead label="Three decisions" heading="What I chose, and what I turned down." />
      <div className={s.decisions}>
        {DECISIONS.map((d, i) => (
          <article key={d.title} className={s.decision} data-reveal>
            <span className={s.decisionNo}>0{i + 1}</span>
            <h3 className={s.decisionTitle}>{d.title}</h3>
            <dl className={s.decisionRows}>
              <div><dt>Chose</dt><dd className={s.body}>{d.chose}</dd></div>
              <div><dt>Turned down</dt><dd className={s.body}>{d.rejected}</dd></div>
              <div><dt>Trade-off</dt><dd className={s.body}>{d.tradeoff}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ── 4. Under the hood ─────────────────────────────────────────── */

const TREE = [
  ["_inbox/", "pasted calls, waiting to be filed"],
  ["clients/", "one folder per client"],
  ["_shared/", "your prices, voice and past work"],
  ["_templates/", "HTML copies of your PDFs"],
  ["_tools/", "the scripts that refuse mistakes"],
  ["STATUS.md", "every client and job at a glance"],
] as const;

const HOMES = [
  ["Who the client is", "client.md"],
  ["What was agreed", "deal.md"],
  ["What you charge", "business.md"],
  ["Every invoice number", "invoice-ledger.md"],
] as const;

export function QuilUnderTheHood() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section ref={ref} className={s.section}>
      <SectionHead label="Under the hood" heading="Your exact design, filled in and printed." />
      <div className={s.hoodGrid}>
        <div>
          <p className={s.body} data-reveal>
            The hard part was matching each person&apos;s own design, not handing them a generic
            template. Quil rebuilds each of your PDFs once as an HTML copy, with your fonts, logo
            and layout. Every document after that is filled into it and printed by a headless
            browser, so a quick invoice looks as finished as a big proposal.
          </p>
          <ul className={s.tree} style={{ marginTop: "2rem" }}>
            {TREE.map(([name, note]) => (
              <li key={name} data-reveal>
                <span>{name}</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={s.body} data-reveal>
            Every fact has one home. A wrong price or a misspelled name is fixed where it lives,
            never patched inside a document, so it can&apos;t drift between the proposal and the
            invoice.
          </p>
          <ul className={s.homes}>
            {HOMES.map(([fact, file]) => (
              <li key={file} data-reveal>
                <span>{fact}</span>
                <span>{file}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── 5. Where it is now ────────────────────────────────────────── */

const DONE = [
  "Transcript intake and client matching",
  "Briefs, questions and drafts in your voice",
  "Approval gate before any PDF",
  "PDFs in your own design",
  "A status board across every client",
];

const PLANNED = [
  "Add-on and retainer contracts",
  "Monthly retainer report",
  "A setup script that checks your templates",
];

export function QuilNowNext() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section
      ref={ref}
      className={s.section}
      style={{ paddingBottom: "clamp(5rem, 10vw, 10rem)" }}
    >
      <SectionHead label="Where it is now" heading="In use on my own client work. Still growing." />
      <div className={s.hoodGrid}>
        <div>
          <p className={s.body} data-reveal>
            I run my own client work through Quil. Each new call becomes a filed job with a brief
            and drafted documents, and the PDFs come out in my own design.
          </p>
          <p className={s.body} data-reveal style={{ marginTop: "1.25rem" }}>
            Setup is the weak spot. Each template needs its HTML copy built once, and that&apos;s
            real work even with an agent doing most of it. The default flow also assumes 50/50
            billing.
          </p>
          <div className={s.ctaRow} data-reveal>
            <a className={`${s.cta} ${s.ctaPrimary}`} href={GITHUB_URL} target="_blank" rel="noreferrer">
              View Quil on GitHub
            </a>
            <Link className={s.cta} href="/contact">
              Build one for my business
            </Link>
          </div>
        </div>
        <ul className={s.checklist}>
          {DONE.map((item) => (
            <li key={item} data-reveal>
              <span className={s.tick} data-done aria-hidden="true">✓</span>
              <span>{item}</span>
            </li>
          ))}
          {PLANNED.map((item) => (
            <li key={item} data-reveal className={s.planned}>
              <span className={s.tick} aria-hidden="true" />
              <span>{item} <em style={{ fontStyle: "normal" }}>· planned</em></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
