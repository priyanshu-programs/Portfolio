import type { CSSProperties, ReactNode } from "react";
import { UserRound } from "lucide-react";
import Image from "@/components/ui/SiteImage";

/*
 * The six scenes shown in the pipeline's porthole, one per stage. Scenes 1, 2
 * and 6 are ported from the Quil site (D:\1_PERSONAL PROJECTS\QUIL\quil-site,
 * app/components/StepScenes.tsx); 3, 4 and 5 are new, built from the same parts
 * (terminal, template stack, wires). Every scene is a 1.22:1 canvas sized in
 * cqw. Motion lives in pipeline.css and only runs while a scene is active;
 * the markup on its own is the resting state.
 */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

function Scene({ name, children }: { name: string; children: ReactNode }) {
  return <div className={`scene workbench scene-${name}`}>{children}</div>;
}

/* ── shared parts ─────────────────────────────────────────────── */

/** A studio's own four-page proposal template. `client` fills in Acme's details. */
function TemplateStack({ client = false, port = false }: { client?: boolean; port?: boolean }) {
  const fill = (value: string) => (client ? <span className="pt-fill">{value}</span> : "—");
  return (
    <div className="pt-stack" aria-hidden="true">
      <div className="pt-page pt-p4">
        <div className="pt-side">
          <svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="6.5" /></svg>
          <svg viewBox="0 0 20 20"><rect x="4" y="4" width="12" height="12" /></svg>
          <svg viewBox="0 0 20 20"><path d="M10 3.5 17 16.5H3z" /></svg>
        </div>
        <div className="pt-body">
          <p className="pt-h">Investment</p>
          <div className="pt-rule" /><div className="pt-rule pt-short" /><div className="pt-rule" />
          <p className="pt-total"><span>Total</span><span>{fill("8,000")}</span></p>
        </div>
      </div>
      <div className="pt-page pt-p3">
        <p className="pt-h">Timeline</p>
        {client && <p className="pt-launch">Launch {fill("10 March")}</p>}
        <div className="pt-grid">{Array.from({ length: 24 }, (_, k) => <span key={k} />)}</div>
        <div className="pt-bars">
          <span style={v({ "--a": 0, "--b": 3 })} />
          <span style={v({ "--a": 2, "--b": 4 })} />
          <span style={v({ "--a": 4, "--b": 2 })} />
        </div>
      </div>
      <div className="pt-page pt-p2">
        <div className="pt-p2-top">
          <svg className="pt-down" viewBox="0 0 20 40"><path d="M10 2v34M3 29l7 7 7-7" /></svg>
          <p className="pt-h">Scope<br />and approach</p>
        </div>
        <div className="pt-row"><b>01</b><span>Discovery</span></div>
        <div className="pt-row"><b>02</b><span>Design</span></div>
        <div className="pt-row"><b>03</b><span>Build</span></div>
      </div>
      <div className="pt-page pt-p1">
        <p className="pt-studio"><span className="pt-mark" />Northfold<br />Studio</p>
        <p className="pt-title">Proposal</p>
        <p className="pt-sub">Website build<br />prepared for {fill("Acme Corp")}</p>
        <svg className="pt-arrow" viewBox="0 0 40 40"><path d="M6 6 33 33M14 33h19V14" /></svg>
        <p className="pt-foot">2026</p>
      </div>
      {port && <span className="pt-port pt-port-out" />}
    </div>
  );
}

function QuilNode({ call = false }: { call?: boolean }) {
  return (
    <div className="pt-node">
      {call ? (
        <><span className="pt-port pt-port-call" /><span className="pt-port pt-port-tpl" /></>
      ) : (
        <span className="pt-port pt-port-in" />
      )}
      <div className="pt-node-head">
        <Image src="/images/quil-logo.png" width={28} height={28} alt="" className="pt-node-logo" />
        <span>Quil</span><span className="pt-node-more">···</span>
      </div>
      {call && (
        <div className="pt-node-row">
          <span>Call</span>
          <span className="pt-state"><span className="pt-none">—</span><span className="pt-got">transcript.md</span></span>
        </div>
      )}
      <div className="pt-node-row"><span>Template</span><span>proposal.html</span></div>
      <div className="pt-node-row"><span>Pages</span><span>4</span></div>
      <div className="pt-node-row">
        <span>Status</span>
        <span className="pt-state"><span className="pt-wait">Waiting</span><span className="pt-ok">Connected</span></span>
      </div>
    </div>
  );
}

/** A terminal session. t = when the line appears (ms after the scene starts). */
type CliLine = { who: "$" | "quil" | "you" | "ok"; text: string; t: number };

function Cli({ lines, title = "quil — ~/clients/acme-corp", caretAt, children }: {
  lines: CliLine[];
  title?: string;
  caretAt?: number;
  children?: ReactNode;
}) {
  return (
    <div className="cli" aria-hidden="true">
      <div className="cli-bar"><i /><i /><i /><span>{title}</span></div>
      <div className="cli-body">
        {lines.map((l, i) => {
          const typed = l.who === "you" || l.who === "$";
          return (
            <p key={i} className={`cli-line cli-${l.who === "$" ? "cmd" : l.who}`} style={v({ "--t": `${l.t}ms` })}>
              <span className="cli-who">
                {l.who === "you" ? <UserRound className="cli-person" strokeWidth={2.25} /> : l.who === "quil" ? "●" : l.who === "ok" ? "✓" : "$"}
              </span>
              {typed
                ? <span className="cli-type" style={v({ "--n": l.text.length })}>{l.text}</span>
                : <span>{l.text}</span>}
            </p>
          );
        })}
        {children}
        {caretAt !== undefined && (
          <p className="cli-line cli-you cli-end" style={v({ "--t": `${caretAt}ms` })}>
            <span className="cli-who"><UserRound className="cli-person" strokeWidth={2.25} /></span>
            <span className="cli-caret" />
          </p>
        )}
      </div>
    </div>
  );
}

/* ── 1 · Plug in your template ─────────────────────────────────── */

export function SceneTemplate() {
  return (
    <Scene name="design">
      <TemplateStack port />
      <svg className="pt-wire" viewBox="0 0 100 82" preserveAspectRatio="none" aria-hidden="true">
        <path className="pt-wire-tpl" d="M40 34.5 H47 Q50 34.5 50 36.5 V37.2 Q50 39.2 53 39.2 H63" pathLength={1} />
      </svg>
      <QuilNode />
      <p className="work-status"><span className="work-status-dot" />Saved as your template</p>
    </Scene>
  );
}

/* ── 2 · Paste the call ────────────────────────────────────────── */

type CallWord = { t: string; key?: boolean; o: [number, number]; s: [number, number, number]; d: number };
const CALL_ROWS: CallWord[][] = [
  [{ t: "Hi,", o: [-7.5, 26.95], s: [14.6, 1, -6], d: 1300 }, { t: "Acme Corp", key: true, o: [-13.3, 26.95], s: [-3.6, 4.5, 4], d: 800 }, { t: "here.", o: [-19.7, 26.95], s: [-4.4, 10.5, 8], d: 2300 }],
  [{ t: "We need a", o: [-9.6, 23.85], s: [11.6, 5.2, -3], d: 1800 }, { t: "new website", key: true, o: [-18.15, 23.85], s: [-3.3, -1.6, -5], d: 1050 }],
  [{ t: "live by", o: [-8.9, 20.85], s: [12.6, -2, 6], d: 2550 }, { t: "10 March", key: true, o: [-15.75, 20.85], s: [-6.9, 1.9, 3], d: 1550 }],
  [{ t: "budget", o: [-8.55, 17.75], s: [0.6, 2.3, -7], d: 2050 }, { t: "around 8k", key: true, o: [-15.4, 17.75], s: [6.8, 1.8, 5], d: 2800 }],
];
const WAVE = [0.35, 0.6, 0.45, 0.85, 0.55, 1, 0.7, 0.4, 0.9, 0.5, 0.75, 0.35, 0.65, 0.95, 0.5, 0.3, 0.6, 0.4];

export function SceneCall() {
  let n = 0;
  return (
    <Scene name="call">
      <TemplateStack />
      <svg className="pt-wire" viewBox="0 0 100 82" preserveAspectRatio="none" aria-hidden="true">
        <path className="pt-wire-tpl" d="M57 64 H59 Q61.5 64 61.5 61.5 V44.8 Q61.5 42.3 64 42.3 H66" pathLength={1} />
        <path className="pt-wire-call" d="M57 18 H59 Q61.5 18 61.5 20.5 V37.25 Q61.5 39.75 64 39.75 H66" pathLength={1} />
      </svg>
      <QuilNode call />
      <div className="tw-call" aria-hidden="true">
        <span className="tw-phone">
          <svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
        </span>
        <span className="tw-wave">
          {WAVE.map((h, k) => <i key={k} style={v({ "--h": h, "--w": `${(k * 173) % 500}ms` })} />)}
        </span>
      </div>
      <div className="tw-transcript" aria-hidden="true">
        <div className="tw-frame"><div className="tw-head"><span>transcript.md</span><span>12:04</span></div></div>
        <div className="tw-lines">
          {CALL_ROWS.map((row, r) => (
            <div className="tw-row" key={r}>
              {row.map((w) => {
                const a = n++;
                return (
                  <span
                    key={w.t}
                    className={`tw-word${w.key ? " is-key" : ""}`}
                    style={v({
                      "--ox": `${w.o[0]}cqw`, "--oy": `${w.o[1]}cqw`,
                      "--sx": `${w.s[0]}cqw`, "--sy": `${w.s[1]}cqw`, "--sr": `${w.s[2]}deg`,
                      "--d": `${w.d}ms`, "--a": `${a * 55}ms`, "--k": `${a * 70}ms`,
                    })}
                  >
                    {w.t}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <span className="pt-port tw-port" />
      </div>
    </Scene>
  );
}

/* ── 3 · Confirm the client (you sign off) ─────────────────────── */

const CLIENT_CLI: CliLine[] = [
  { who: "$", text: "quil intake", t: 400 },
  { who: "quil", text: "Saved to _inbox/. Whose call is this?", t: 1500 },
  { who: "quil", text: "Closest match: Acme Corp. Them?", t: 2400 },
  { who: "you", text: "yes", t: 3300 },
  { who: "quil", text: "New job, a website build. Project?", t: 4100 },
  { who: "you", text: "y", t: 5000 },
  { who: "ok", text: "Job opened. Transcript filed.", t: 5700 },
];

const TREE: { name: string; depth: number; file?: boolean; hot?: boolean }[] = [
  { name: "acme-corp/", depth: 0 },
  { name: "client.md", depth: 1, file: true },
  { name: "CONTEXT.md", depth: 1, file: true },
  { name: "projects/", depth: 1 },
  { name: "2026-03 Website build/", depth: 2, hot: true },
  { name: "00_intake/transcript.md", depth: 3, file: true, hot: true },
  { name: "CONTEXT.md", depth: 3, file: true },
];

export function SceneClient() {
  return (
    <Scene name="client">
      <Cli lines={CLIENT_CLI} />
      <div className="cl-tree" aria-hidden="true">
        <p className="cl-tree-head">clients /</p>
        {TREE.map((row, i) => (
          <p
            key={row.name + i}
            className={`cl-row${row.file ? " is-file" : ""}${row.hot ? " is-hot" : ""}`}
            style={v({ "--depth": row.depth, "--t": `${6000 + i * 160}ms` })}
          >
            {row.name}
          </p>
        ))}
      </div>
    </Scene>
  );
}

/* ── 4 · Draft from your template and the call ─────────────────── */

export function SceneDraft() {
  return (
    <Scene name="draft">
      <div className="dr-transcript" aria-hidden="true">
        <p className="dr-label">transcript.md</p>
        <p><span className="dr-key">Acme Corp</span> here.</p>
        <p>We need a <span className="dr-key">new website</span></p>
        <p>live by <span className="dr-key">10 March</span></p>
        <p>budget <span className="dr-key">around 8k</span></p>
        <span className="pt-port dr-port-a" />
      </div>
      <TemplateStack />
      <span className="pt-port dr-port-b" aria-hidden="true" />
      <svg className="pt-wire" viewBox="0 0 100 82" preserveAspectRatio="none" aria-hidden="true">
        <path className="dr-wire-a" d="M33.5 21 H37 Q39.5 21 39.5 23.5 V32 Q39.5 34.5 42 34.5 H45" pathLength={1} />
        <path className="dr-wire-b" d="M26 55 H37 Q39.5 55 39.5 52.5 V42 Q39.5 39.5 42 39.5 H45" pathLength={1} />
      </svg>
      <div className="dr-doc" aria-hidden="true">
        <div className="dr-doc-head"><span>proposal / draft-v1.md</span><span className="dr-pages">4 pages</span></div>
        <p className="dr-line dr-title" style={v({ "--t": "1900ms" })}>Proposal for <b className="dr-fill">Acme Corp</b></p>
        <p className="dr-line" style={v({ "--t": "2400ms" })}>A <b className="dr-fill">new website</b>, built in three phases.</p>
        <p className="dr-line" style={v({ "--t": "2900ms" })}>Discovery · Design · Build</p>
        <p className="dr-line" style={v({ "--t": "3400ms" })}>
          Launch on{" "}
          <span className="dr-ask-wrap"><span className="dr-ask">[ASK: 3rd or 10th?]</span><b className="dr-fill dr-answer">10 March</b></span>
        </p>
        <p className="dr-line" style={v({ "--t": "6300ms" })}>Investment <b className="dr-fill">8,000</b>, 50% up front.</p>
        <div className="dr-q" style={v({ "--t": "3900ms" })}>
          <span className="dr-q-who">●</span>Launch is in March. The 3rd or the 10th?
        </div>
        <div className="dr-a" style={v({ "--t": "4900ms" })}>
          <UserRound className="dr-person" strokeWidth={2.25} />10th
        </div>
      </div>
      <p className="work-status dr-status"><span className="work-status-dot" />Showing you the whole text</p>
    </Scene>
  );
}

/* ── 5 · Approve the text (you sign off) ───────────────────────── */

const APPROVE_CLI: CliLine[] = [
  { who: "quil", text: "That's the whole proposal. Approve?", t: 500 },
  { who: "you", text: "approve", t: 1500 },
  { who: "ok", text: "Saved as approved.md. Locked.", t: 2700 },
  { who: "quil", text: "No PDF yet. Ask when you're ready.", t: 3500 },
];

export function SceneApprove() {
  return (
    <Scene name="approve">
      <div className="ap-doc" aria-hidden="true">
        <div className="dr-doc-head"><span>proposal / approved.md</span></div>
        <p className="dr-line dr-title">Proposal for <b className="dr-fill">Acme Corp</b></p>
        <p className="dr-line">A <b className="dr-fill">new website</b>, built in three phases.</p>
        <p className="dr-line">Discovery · Design · Build</p>
        <p className="dr-line">Launch on <b className="dr-fill">10 March</b></p>
        <p className="dr-line">Investment <b className="dr-fill">8,000</b>, 50% up front.</p>
      </div>
      <Cli lines={APPROVE_CLI} caretAt={4300} />
    </Scene>
  );
}

/* ── 6 · Ask for the PDF (you sign off) ────────────────────────── */

const PRINT_CLI: CliLine[] = [
  { who: "ok", text: "approved.md · no PDF yet", t: 0 },
  { who: "you", text: "generate the PDF", t: 700 },
  { who: "quil", text: "proposal.html → final.pdf", t: 2100 },
];

const SPARKS = [
  { x: 31, y: 12, s: 3.6, d: 0, gold: true }, { x: 68, y: 31, s: 4.5, d: 120 },
  { x: 64.5, y: 9, s: 2.4, d: 240 }, { x: 30, y: 44, s: 2.8, d: 340, gold: true },
];

export function ScenePrint() {
  return (
    <Scene name="print">
      <Cli lines={PRINT_CLI}>
        <p className="cli-line cli-quil cli-progress" style={v({ "--t": "2400ms" })}>
          <span className="cli-who" />
          <span className="cli-bar-track"><span className="cli-bar-fill" /></span>
        </p>
        <p className="cli-line cli-ok" style={v({ "--t": "4100ms" })}><span className="cli-who">✓</span><span>final.pdf · 4 pages</span></p>
      </Cli>
      <TemplateStack client />
      <div className="pr-sparks" aria-hidden="true">
        {SPARKS.map((p, k) => (
          <svg
            key={k}
            className={`pr-spark${p.gold ? " is-gold" : ""}`}
            viewBox="0 0 20 20"
            style={v({ left: `${p.x}cqw`, top: `${p.y}cqw`, width: `${p.s}cqw`, height: `${p.s}cqw`, "--d": `${p.d}ms` })}
          >
            <path d="M10 0C10.8 6.4 13.6 9.2 20 10 13.6 10.8 10.8 13.6 10 20 9.2 13.6 6.4 10.8 0 10 6.4 9.2 9.2 6.4 10 0Z" />
          </svg>
        ))}
      </div>
    </Scene>
  );
}

export const SCENES = [SceneTemplate, SceneCall, SceneClient, SceneDraft, SceneApprove, ScenePrint];
