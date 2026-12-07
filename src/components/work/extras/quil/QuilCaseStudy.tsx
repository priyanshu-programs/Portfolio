"use client";

/**
 * Quil's own case-study sections, mounted by CaseStudy.tsx through the slug
 * registry in ../index.tsx. Copy lives here, not in Sanity: these sections are
 * the custom format for one product, and their layout depends on the wording.
 *
 * Every claim is taken from Quil's README. Client names in the mock screens
 * are the README's own placeholder ("Acme Corp"), never a real client.
 */

import { useState } from "react";
import MagneticLivePill from "@/components/ui/MagneticLivePill";
import ChapterRail, { type ChapterLink } from "../../ChapterRail";
import PipelineFigure, { type PipelineStage } from "./pipeline/PipelineFigure";
import FolderFilm from "./film/FolderFilm";
import s from "./QuilCaseStudy.module.css";

const GITHUB_URL = "https://github.com/priyanshu-programs/Quil";

/** The pinned chapter list beside the sections below. Each id is a section's. */
const QUIL_CHAPTERS: readonly ChapterLink[] = [
  { id: "quil-pipeline", label: "The pipeline" },
  { id: "quil-decisions", label: "Key decisions" },
  { id: "quil-hood", label: "Inside Quil" },
  { id: "quil-get", label: "Get Quil" },
];

/** Wraps the four sections: chapter list on the left, all text on the right. */
export function QuilChapters({ children }: { children: React.ReactNode }) {
  return <ChapterRail chapters={QUIL_CHAPTERS}>{children}</ChapterRail>;
}

function SectionHead({ heading, id }: { heading: string; id?: string }) {
  return (
    <h2 id={id} className={s.heading}>
      {heading}
    </h2>
  );
}

/* ── 2. The pipeline ───────────────────────────────────────────── */

// Follows Quil's README "How It Works". Gates are the steps you sign off.
const STAGES: PipelineStage[] = [
  {
    title: "Plug in your template",
    body: "Your own proposal, contract or invoice goes in once. Quil keeps it as the design every document is printed from.",
  },
  {
    title: "Paste the call",
    body: "Drop in the transcript. Quil pulls out the details that matter: who, what, when and the budget.",
  },
  {
    title: "Confirm the client",
    body: "Quil finds the closest match and asks. Once you confirm, the client's folder and a dated job open with the transcript filed inside.",
    gate: true,
  },
  {
    title: "Draft from your template",
    body: "It reads your template's own wording and the call, asks only what your files can't answer, then shows you the whole text.",
  },
  {
    title: "Approve the text",
    body: "Saying approve locks the wording as approved.md. There's still no PDF at this point.",
    gate: true,
  },
  {
    title: "Ask for the PDF",
    body: "Printing is its own request, in your design with the client's details in place. The contract and invoices go round the same loop.",
    gate: true,
  },
];

export function QuilPipeline() {

  return (
    <section id="quil-pipeline" className={s.section} aria-labelledby="quil-pipeline-title">
      <SectionHead
        id="quil-pipeline-title"
        heading="From the call to a PDF, with you signing off on the way."
      />
      <PipelineFigure stages={STAGES} />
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
  return (
    <section id="quil-decisions" className={s.section}>
      <SectionHead heading="What I chose, and what I turned down." />
      {/* A tinted box per decision: its name on the left, its points on the right. */}
      <ul className={s.boxes}>
        {DECISIONS.map((d, i) => (
          <li key={d.title} className={s.box} data-tone={i}>
            <h3 className={s.boxTitle}>{d.title}</h3>
            <ul className={s.points}>
              <li><b>Chose:</b> {d.chose}</li>
              <li><b>Turned down:</b> {d.rejected}</li>
              <li><b>Trade-off:</b> {d.tradeoff}</li>
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── 4. Inside Quil ────────────────────────────────────────────── */

export function QuilUnderTheHood() {
  return (
    <section id="quil-hood" className={s.section}>
      <SectionHead heading="A folder for every client, a dated folder for every call." />
      <p className={s.body} style={{ marginTop: "1.5rem" }}>
        Quil keeps your client records like a CRM, only in plain folders you can open.
      </p>
      <FolderFilm />
    </section>
  );
}

/* ── 5. Get Quil ────────────────────────────────────────────────── */

// Condensed from the README's "Run it locally". Quil is a free resource, so
// the section ends on the download; the pitch after it is a quiet P.S.
const SETUP_URL = `${GITHUB_URL}#run-it-locally`;
const CLONE = "git clone https://github.com/priyanshu-programs/Quil.git";

const GET_STEPS = [
  {
    title: "Clone it",
    body: "Download the folder from GitHub. It has no account, no server and no database.",
    cmd: true,
  },
  {
    title: "Add your design",
    body: "Copy the example files, then plug in a proposal, contract or invoice you already send. It becomes your template.",
  },
  {
    title: "Open it in your agent",
    body: "Claude Code, Codex, Gemini CLI or OpenCode. Ask “how does this work?”, or paste a call transcript.",
  },
];

function GitHubMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.88.87 2.34.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.88.31-1.6.83-2.16-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.16 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
    </svg>
  );
}

/** The clone command with a copy button, after the Quil site's own. */
function CloneCommand() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CLONE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the command stays selectable */
    }
  };
  return (
    <p className={s.cmd}>
      <span className={s.cmdPrompt} aria-hidden="true">$</span>
      <code>{CLONE}</code>
      <button type="button" className={s.cmdCopy} onClick={copy} aria-label={copied ? "Copied" : "Copy command"}>
        {copied ? (
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m3.5 8.5 3 3 6-7" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" /><path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5" /></svg>
        )}
      </button>
    </p>
  );
}

export function QuilGetStarted() {
  return (
    <section
      id="quil-get"
      className={s.section}
      style={{ paddingBottom: "clamp(5rem, 10vw, 10rem)" }}
    >
      <SectionHead heading="Get Quil running in three steps." />

      <ul className={s.getPoints}>
        {GET_STEPS.map((step) => (
          <li key={step.title}>
            <p><b>{step.title}:</b> {step.body}</p>
            {step.cmd && <CloneCommand />}
          </li>
        ))}
      </ul>

      <div className={s.getRow}>
        <a className={s.btn} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          <span>View Quil on GitHub</span>
          <GitHubMark />
        </a>
        <a className={`ink-swipe ${s.quietLink}`} href={SETUP_URL} target="_blank" rel="noopener noreferrer">
          Setup guide
        </a>
      </div>
      <p className={s.fine}>Free · runs on your machine · needs Python 3.10+ and Edge or Chrome</p>

      {/* The pitch: low-key words, but set big enough to be read, with the
          site's own magnetic pill as the way in. */}
      <div className={s.pitch}>
        <p className={s.pitchLine}>
          I built this for my own client work. Happy to build a custom workflow around yours.
        </p>
        <MagneticLivePill href="/contact" internal className="mt-0">
          Let&apos;s talk
        </MagneticLivePill>
      </div>
    </section>
  );
}
