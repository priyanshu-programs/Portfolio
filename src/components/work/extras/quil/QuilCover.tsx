"use client";

/**
 * Quil's case-study cover, animated: the owner's screenshot of the Quil landing
 * page above the IDE, re-created in markup, with a Claude Code session playing
 * in the terminal: the owner types, the agent replies and runs Quil's scripts.
 * Loops while on screen; reduced motion gets the finished conversation, still.
 *
 * The client in the session is Quil's own README placeholder ("Acme Corp").
 */

import { useEffect, useReducer, useRef } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import s from "./QuilCover.module.css";

const sans = Geist({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--qc-sans" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400"], variable: "--qc-mono" });

type Kind = "user" | "say" | "tool" | "result" | "ask";
type Line = { kind: Kind; text: string; arg?: string };

type Step =
  | { type: "type"; text: string }
  | { type: "spin"; label: string; ms: number }
  | ({ type: "line"; ms?: number } & Line)
  | { type: "wait"; ms: number };

const SCRIPT: Step[] = [
  { type: "wait", ms: 900 },
  { type: "type", text: "here's today's call with Acme Corp. file it and draft the proposal" },
  { type: "spin", label: "Reading AGENTS.md", ms: 1300 },
  { type: "line", kind: "say", text: "I'll save the transcript first, then work out whose call it is." },
  { type: "line", kind: "tool", text: "Bash", arg: "python -I _tools/inbox.py path" },
  { type: "line", kind: "result", text: "_inbox/2026-12-06 10-42 transcript.md" },
  { type: "line", kind: "tool", text: "Bash", arg: 'python -I _tools/find_client.py "Acme Corp" "rahul@acme.co"' },
  { type: "line", kind: "result", text: "1. Acme Corp   (company name, email domain)" },
  { type: "line", kind: "say", text: "Looks like Acme Corp. Is this a new project, an add-on or a retainer?", ms: 900 },
  { type: "type", text: "new project, call it Website build" },
  { type: "spin", label: "Opening the job", ms: 1000 },
  { type: "line", kind: "tool", text: "Bash", arg: 'python -I _tools/new_project.py "Acme Corp" "Website build" --kind project' },
  { type: "line", kind: "result", text: "clients/Acme Corp/projects/2026-12-06 Website build/" },
  { type: "line", kind: "tool", text: "Write", arg: "00_intake/brief.md" },
  { type: "line", kind: "result", text: "Wrote 21 lines" },
  { type: "line", kind: "say", text: "Brief's ready. One thing isn't in your files before I draft:" },
  { type: "line", kind: "ask", text: "[ASK] When should work start?", ms: 900 },
  { type: "type", text: "january 6th" },
  { type: "spin", label: "Drafting the proposal", ms: 1600 },
  { type: "line", kind: "tool", text: "Write", arg: "proposal/draft-v1.md" },
  { type: "line", kind: "result", text: "Wrote 64 lines · nothing left to ask" },
  { type: "line", kind: "say", text: "Draft v1 is ready. Say approve when it reads right. No PDF until you ask for one." },
  { type: "wait", ms: 4200 },
];

/** Every line the script produces, for the still reduced-motion frame. */
const FINAL_LINES: Line[] = SCRIPT.flatMap((step): Line[] => {
  if (step.type === "type") return [{ kind: "user", text: step.text }];
  if (step.type === "line") return [{ kind: step.kind, text: step.text, arg: step.arg }];
  return [];
});

type State = { lines: Line[]; draft: string; spin: string | null };
type Action =
  | { type: "reset" }
  | { type: "draft"; text: string }
  | { type: "submit" }
  | { type: "spin"; label: string | null }
  | { type: "line"; line: Line }
  | { type: "final" };

const INITIAL: State = { lines: [], draft: "", spin: null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "reset":
      return INITIAL;
    case "draft":
      return { ...state, draft: action.text };
    case "submit":
      return { ...state, draft: "", lines: [...state.lines, { kind: "user", text: state.draft }] };
    case "spin":
      return { ...state, spin: action.label };
    case "line":
      return { ...state, spin: null, lines: [...state.lines, action.line] };
    case "final":
      return { lines: FINAL_LINES, draft: "", spin: null };
  }
}

const SPINNER = ["✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳"];

/** Claude Code's pixel mascot, as seen in the owner's screenshot. */
const MASCOT = [
  "..XXXXXXX..",
  "..X.XXX.X..",
  "XXXXXXXXXXX",
  "..XXXXXXX..",
  "..X.X.X.X..",
  "..X.X.X.X..",
];

const EXPLORER: { name: string; kind: "folder" | "file"; dim?: boolean; green?: boolean }[] = [
  { name: "_inbox", kind: "folder" },
  { name: "_shared", kind: "folder" },
  { name: "_templates", kind: "folder" },
  { name: "_tools", kind: "folder" },
  { name: ".archify", kind: "folder", dim: true },
  { name: ".claude", kind: "folder", dim: true },
  { name: ".hallmark", kind: "folder", green: true },
  { name: ".trail", kind: "folder", dim: true },
  { name: "assets", kind: "folder" },
  { name: "clients", kind: "folder", dim: true },
  { name: "Templates", kind: "folder", dim: true },
  { name: ".gitignore", kind: "file" },
  { name: ".ignore", kind: "file" },
  { name: "AGENTS.md", kind: "file" },
];

function LogLine({ line }: { line: Line }) {
  switch (line.kind) {
    case "user":
      return <div className={`${s.line} ${s.user}`}>{line.text}</div>;
    case "tool":
      return (
        <div className={`${s.line} ${s.tool}`}>
          <b>{line.text}</b>({line.arg})
        </div>
      );
    case "result":
      return <div className={`${s.line} ${s.result}`}>{"  ⎿  "}{line.text}</div>;
    case "ask":
      return <div className={`${s.line} ${s.ask}`}>{"  "}{line.text}</div>;
    default:
      return <div className={`${s.line} ${s.say}`}>{line.text}</div>;
  }
}

function Spinner({ label }: { label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let i = 0;
    const id = window.setInterval(() => {
      i = (i + 1) % SPINNER.length;
      if (ref.current) ref.current.textContent = SPINNER[i];
    }, 110);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className={`${s.line} ${s.spin}`}>
      <span ref={ref}>{SPINNER[0]}</span> {label}… <span className={s.dim}>(esc to interrupt)</span>
    </div>
  );
}

export default function QuilCover() {
  const frameRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [state, dispatch] = useReducer(reducer, INITIAL);

  // Follow the newest line, like a terminal.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [state.lines, state.spin]);

  // Fit the 1600px design to the cover's width.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const fit = () => frame.style.setProperty("--qc-scale", String(frame.clientWidth / 1600));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(frame);
    return () => ro.disconnect();
  }, []);

  // Play the script while on screen; start over each time it comes back.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.setTimeout(() => dispatch({ type: "final" }), 0);
      return () => window.clearTimeout(id);
    }

    let run = 0;
    const timers = new Set<number>();
    const sleep = (ms: number, token: number) =>
      new Promise<boolean>((resolve) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          resolve(token === run);
        }, ms);
        timers.add(id);
      });

    const play = async (token: number) => {
      while (token === run) {
        dispatch({ type: "reset" });
        for (const step of SCRIPT) {
          if (step.type === "wait") {
            if (!(await sleep(step.ms, token))) return;
          } else if (step.type === "type") {
            for (let i = 1; i <= step.text.length; i++) {
              // Human-ish rhythm: a little slower after spaces and punctuation.
              const ch = step.text[i - 1];
              const delay = 38 + Math.random() * 40 + (/[ .,]/.test(ch) ? 60 : 0);
              if (!(await sleep(delay, token))) return;
              dispatch({ type: "draft", text: step.text.slice(0, i) });
            }
            if (!(await sleep(450, token))) return;
            dispatch({ type: "submit" });
          } else if (step.type === "spin") {
            if (!(await sleep(250, token))) return;
            dispatch({ type: "spin", label: step.label });
            if (!(await sleep(step.ms, token))) return;
            dispatch({ type: "spin", label: null });
          } else {
            if (!(await sleep(step.ms ?? (step.kind === "result" ? 260 : 620), token))) return;
            dispatch({ type: "line", line: { kind: step.kind, text: step.text, arg: step.arg } });
          }
        }
      }
    };

    const stop = () => {
      run++;
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };

    const io = new IntersectionObserver(([entry]) => {
      stop();
      if (entry?.isIntersecting) void play(run);
    });
    io.observe(frame);
    return () => {
      io.disconnect();
      stop();
    };
  }, []);

  return (
    <div
      ref={frameRef}
      className={`${s.frame} ${sans.variable} ${mono.variable}`}
      role="img"
      aria-label="Quil's landing page above an IDE where Claude Code runs Quil: a call is filed, a brief is written and a proposal is drafted"
    >
      <div className={s.stage} aria-hidden="true">
        {/* Landing hero */}
        <div className={s.nav}>
          <div className={s.brand}>
            <b>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/quil/quil-logo.png" alt="" />
              Quil
            </b>
            <span>How it works</span>
            <span>What it does</span>
            <span>Questions</span>
          </div>
          <div className={s.navRight}>
            <span>Setup guide</span>
            <span className={s.btn}>View on GitHub</span>
          </div>
        </div>
        {/* A div, not a heading: this is a picture of Quil's page, and it now
            also renders on /work, where a real h2 would add "Close the deal."
            to that page's outline. */}
        <div className={s.h1}>
          Close the deal.
          <br />
          Skip the formatting.
        </div>
        <p className={s.sub}>
          Quil turns a client call into a finished document in your own branding, ready to send
          once you approve it.
        </p>
        <div className={s.ctas}>
          <span className={s.btn}>View Quil on GitHub ◉</span>
          <span>See how it works</span>
        </div>
        <div className={s.clone}>
          <i>$</i>git clone https://github.com/priyanshu-programs/Quil.git <span>⧉</span>
        </div>

        {/* IDE */}
        <div className={s.ide}>
          <div className={s.titleBar}>
            <div className={s.menu}>
              <svg className={s.logo} viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 1.5 14.5 14h-3.2L8 7.6 4.7 14H1.5Z" fill="#4c8dff" />
              </svg>
              <span>File</span><span>Edit</span><span>Selection</span><span>View</span>
              <span>Go</span><span>Run</span><span>Terminal</span><span>Help</span>
            </div>
            <span>Document Generator - Antigravity IDE - claude</span>
            <div className={s.barRight}>
              <span>▣</span><span>◧</span><span>⬓</span><span>◨</span><span>⌕</span>
              <span className={s.badge}>⚙</span>
              <span className={s.update}>Restart to Update →</span>
              <span>—</span><span>❐</span><span>✕</span>
            </div>
          </div>

          <div className={s.body}>
            <div className={s.activity}>
              <span /><span /><span /><span /><span /><span />
            </div>

            <div className={s.explorer}>
              <div className={s.explorerHead}><span>Explorer</span><span>···</span></div>
              <div className={s.entry} style={{ paddingLeft: 12 }}>⌄ Document Generator</div>
              {EXPLORER.map((e) => (
                <div
                  key={e.name}
                  className={s.entry}
                  data-kind={e.kind}
                  data-dim={e.dim ? "" : undefined}
                  data-green={e.green ? "" : undefined}
                >
                  <span>{e.name}</span>
                </div>
              ))}
            </div>

            <div className={s.terminal}>
              <div className={s.tabs}>
                <div className={s.tab}>▣ claude <span className={s.dim}>✕</span></div>
                <div className={s.tabTools}>
                  <b>✻</b><span>+ ⌄</span><span>◎</span><span>◫</span><span>🔒︎</span><span>←</span><span>···</span>
                </div>
              </div>

              <div ref={logRef} className={s.log}>
                <div className={s.header}>
                  <div className={s.mascot}>
                    {MASCOT.flatMap((row, r) =>
                      row.split("").map((c, i) => (
                        <i key={`${r}-${i}`} data-off={c === "." ? "" : undefined} />
                      ))
                    )}
                  </div>
                  <div className={s.headerText}>
                    <div><b>Claude Code</b> <span className={s.dim}>v2.1.337</span></div>
                    <div className={s.dim}>Opus 5.5 with medium effort · Claude Pro</div>
                    <div className={s.dim}>D:\1_PERSONAL PROJECTS\1_SYSTEMS\BIZ\Document Generator</div>
                  </div>
                </div>
                {state.lines.map((line, i) => (
                  <LogLine key={i} line={line} />
                ))}
                {state.spin && <Spinner label={state.spin} />}
              </div>

              <div className={s.input}>
                {state.draft}
                <span className={s.caret} />
              </div>
              <div className={s.hint}>? for shortcuts</div>
            </div>

            <div className={s.agent}>
              <div className={s.agentHead}><span>Agent</span><span className={s.dim}>+ ⟲ ··· ✕</span></div>
              <div className={s.agentFoot}>
                <b>Document Generator</b>
                <div className={s.agentBox}>Ask anything, @ to mention, / for actions</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
