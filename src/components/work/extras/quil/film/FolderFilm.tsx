"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { UserRound } from "lucide-react";
import { CLAUDE_MARK } from "@/components/ui/brandMarks";
import "./film.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * "Inside Quil" as a short looping explainer, built from glass folders (after
 * the owner's reference), paper files and one Claude Code × Quil session.
 * Folder names follow Quil's CONTEXT.md; the clients are made up. One GSAP
 * timeline drives a camera over a world authored at 1600×900:
 *   1 · the clients folder opens on the existing clients;
 *   2 · a call comes in, prints a transcript, and the session reads it and
 *       guesses the client; you confirm;
 *   3 · Acme's folder, its projects folder and the dated job form;
 *   4 · you ask for a proposal, it asks what to cover, you pick, it drafts;
 *   5 · you approve and ask for the PDF; the _templates reference flows into
 *       the session and a filled proposal.pdf comes out;
 *   6 · the camera pulls back to the whole record and the STATUS board.
 * Plays while on screen and loops.
 */

const W = 1600;
const H = 900;

type Item =
  | { id: string; kind: "folder"; x: number; y: number; label: string; hot?: boolean }
  | { id: string; kind: "file"; x: number; y: number; label: string; ext: string; check?: boolean; big?: boolean };

const ITEMS: Item[] = [
  { id: "clients", kind: "folder", x: 250, y: 450, label: "clients" },
  { id: "lumen", kind: "folder", x: 650, y: 205, label: "Lumen Studio" },
  { id: "north", kind: "folder", x: 650, y: 695, label: "Northwind Cafe" },
  { id: "acme", kind: "folder", x: 650, y: 450, label: "Acme Corp", hot: true },
  { id: "projects", kind: "folder", x: 1000, y: 450, label: "projects" },
  { id: "job", kind: "folder", x: 1350, y: 450, label: "2026-03-02 · Website build", hot: true },
  { id: "templates", kind: "folder", x: 2150, y: 820, label: "_templates" },
  { id: "draft", kind: "file", x: 2420, y: 230, label: "draft-v1.md", ext: "md", check: true },
  { id: "pdf", kind: "file", x: 2420, y: 600, label: "proposal.pdf", ext: "pdf", big: true },
];

/** The session box: where it sits in scene 2, and where it works from scenes 4–6. */
const SES_W = 640;
const SES_H = 450;
const SES_CALL = { x: 1180, y: 560 };
const SES = { x: 1900, y: 340 };
const CALL = { x: 1180, y: 110 };
const TRANSCRIPT = { x: 1180, y: 238 };

const at = (id: string) => ITEMS.find((i) => i.id === id)!;

/** A point and its half-width, for any end of a link. */
const node = (id: string) => {
  if (id === "session") return { x: SES.x, y: SES.y, hw: SES_W / 2, hh: SES_H / 2 };
  const it = at(id);
  const hw = it.kind === "folder" ? 100 : it.big ? 95 : 60;
  return { x: it.x, y: it.y, hw, hh: 88 };
};

/** [from, to, vertical?]: horizontal links run right edge → left edge; vertical ones top → bottom. */
const LINKS: [string, string, "v"?][] = [
  ["clients", "lumen"], ["clients", "north"], ["clients", "acme"],
  ["acme", "projects"], ["projects", "job"],
  ["job", "session"], ["session", "draft"], ["templates", "session", "v"], ["session", "pdf"],
];

const path = (a: string, b: string, v?: "v") => {
  const p = node(a);
  const q = node(b);
  if (v) {
    const y1 = p.y - p.hh;
    const y2 = q.y + q.hh;
    const my = (y1 + y2) / 2;
    // Land under the source where the box is wide enough.
    const x2 = Math.max(q.x - q.hw + 40, Math.min(p.x, q.x + q.hw - 40));
    return `M${p.x} ${y1} C${p.x} ${my} ${x2} ${my} ${x2} ${y2}`;
  }
  const x1 = p.x + p.hw;
  const x2 = q.x - q.hw;
  const mx = (x1 + x2) / 2;
  return `M${x1} ${p.y} C${mx} ${p.y} ${mx} ${q.y} ${x2} ${q.y}`;
};

const CAPTIONS = [
  "Every client gets a folder.",
  "A call comes in. Quil reads it and asks whose it is.",
  "You confirm, and a dated job opens.",
  "Tell it what to make. It asks before it writes.",
  "Your template, filled in for this client.",
  "Your whole client list, always up to date.",
];

const TRANSCRIPT_LINES = ["Hi, it's Dana from Acme Corp.", "We need a new website.", "We launch in March."];

type Who = "quil" | "you" | "ok";
type Line = { id: string; who: Who; text: string };

/** What the session says while it files the call. */
const TERM_A: Line[] = [
  { id: "a1", who: "quil", text: "Reading the call…" },
  { id: "a2", who: "quil", text: "Heard: Acme, new site, March launch" },
  { id: "a3", who: "quil", text: "New client? Sounds like Acme Corp." },
  { id: "a4", who: "you", text: "yes, add them" },
  { id: "a5", who: "ok", text: "Filed under clients/acme-corp" },
];

/** What it says while it writes the proposal. The chips sit after b2. */
const TERM_B: Line[] = [
  { id: "b1", who: "you", text: "make a proposal out of this" },
  { id: "b2", who: "quil", text: "What should it cover?" },
  { id: "b4", who: "ok", text: "draft-v1.md written" },
  { id: "b5", who: "you", text: "looks good, generate the PDF" },
  { id: "b6", who: "quil", text: "Using _templates/proposal.html" },
  { id: "b7", who: "ok", text: "proposal.pdf · Acme details filled" },
];

const CHIPS = [
  { label: "Scope", pick: true },
  { label: "Timeline", pick: true },
  { label: "Pricing", pick: true },
  { label: "Case studies", pick: false },
];

const PDF_FIELDS = ["Acme Corp", "Website build", "2 Mar 2026"];

const BOARD = [
  ["Acme Corp", "Website build", "proposal ready"],
  ["Lumen Studio", "Site care", "running"],
  ["Northwind Cafe", "Booking form", "paid"],
];

const FLOW_DOTS = 4;

export default function FolderFilm() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // The world is authored at 1600×900 and scaled to the stage.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const fit = () => stage.style.setProperty("--k", String(stage.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const cam = q(".ff-cam")[0];
      const session = q(".ff-session")[0];
      const item = (id: string) => q(`[data-ff="${id}"]`);
      const inner = (id: string) => q(`[data-ff="${id}"] .ff-inner`);
      const line = (a: string, b: string) => q(`[data-link="${a}-${b}"]`)[0] as unknown as SVGPathElement;
      const ln = (id: string) => q(`[data-ln="${id}"]`);
      const camAt = (cx: number, cy: number, s: number) => ({ x: W / 2 - cx * s, y: H / 2 - cy * s, scale: s });
      const centred = { xPercent: -50, yPercent: -50 };

      // Place every item at its world point, centred.
      ITEMS.forEach((it) => gsap.set(item(it.id), { x: it.x, y: it.y, ...centred }));

      // Links draw by their measured length (a normalised pathLength rendered
      // as a pop under the nested scales).
      const links = q(".ff-link") as unknown as SVGPathElement[];
      const lenOf = (el: Element) => (el as SVGPathElement).getTotalLength();
      links.forEach((el) => gsap.set(el, { strokeDasharray: lenOf(el), strokeDashoffset: lenOf(el) }));

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        // A still of the last scene: the whole record, the PDF filled.
        gsap.set(cam, { ...camAt(1325, 262, 0.53), transformOrigin: "0 0" });
        gsap.set(links, { strokeDashoffset: 0 });
        gsap.set(session, { x: SES.x, y: SES.y, ...centred });
        gsap.set(q(".ff-group-a"), { autoAlpha: 0 });
        gsap.set(q(".ff-board"), { autoAlpha: 1 });
        gsap.set(q(".ff-cap")[CAPTIONS.length - 1], { autoAlpha: 1 });
        gsap.set(q(".ff-call, .ff-transcript"), { autoAlpha: 0 });
        gsap.set(q('.ff-chip[data-pick="true"]'), { backgroundColor: "#d2ae78", color: "#1d1b18" });
        return;
      }

      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.4, defaults: { ease: "power3.out" } });

      // Reset (runs at the top of every loop).
      tl.set(q(".ff-world"), { autoAlpha: 1 }, 0)
        .set(cam, { ...camAt(450, 450, 1.05), transformOrigin: "0 0" }, 0)
        .set(q(".ff-inner"), { autoAlpha: 0, scale: 0.55, y: 30 }, 0)
        .set(q(".ff-sheet"), { yPercent: 40 }, 0)
        .set(links, { strokeDashoffset: (_: number, el: Element) => lenOf(el) }, 0)
        .set(q(".ff-flow"), { opacity: 0 }, 0)
        .set(q(".ff-cap"), { autoAlpha: 0, y: 12 }, 0)
        .set(q(".ff-board, .ff-row"), { autoAlpha: 0, y: 16 }, 0)
        .set(q(".ff-call"), { autoAlpha: 0, x: CALL.x - 300, y: CALL.y, ...centred, scale: 1 }, 0)
        .set(q(".ff-transcript"), { autoAlpha: 0, x: TRANSCRIPT.x, y: TRANSCRIPT.y, ...centred, scale: 1, clipPath: "inset(0% 0% 100% 0%)" }, 0)
        .set(session, { autoAlpha: 0, x: SES_CALL.x, y: SES_CALL.y, ...centred, scale: 0.9 }, 0)
        .set(q(".ff-group-a, .ff-group-b"), { autoAlpha: 1, y: 0 }, 0)
        .set(q(".ff-ln"), { autoAlpha: 0, y: 10 }, 0)
        .set(q(".ff-chip"), { autoAlpha: 0, scale: 0.7, backgroundColor: "rgba(255,255,255,0.08)", color: "#b3ada3" }, 0)
        .set(q(".ff-ring"), { autoAlpha: 0 }, 0)
        .set(q(".ff-field"), { autoAlpha: 0, x: -10 }, 0)
        .set(q(".ff-glow"), { autoAlpha: 0, scale: 0.6 }, 0)
        .set(q(".ff-check, .ff-spark"), { autoAlpha: 0, scale: 0 }, 0);

      const pop = (id: string, t: number) => {
        tl.to(inner(id), { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: "back.out(1.5)" }, t);
        // Folders open as they land: the sheets rise out of them.
        if (at(id).kind === "folder") {
          tl.to(q(`[data-ff="${id}"] .ff-sheet`), { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06 }, t + 0.25);
        }
      };
      // A link grows from its start to its end.
      const draw = (a: string, b: string, t: number, d = 1) => {
        const el = line(a, b);
        const len = el.getTotalLength();
        tl.fromTo(el, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut", immediateRender: false }, t);
      };
      const caption = (i: number, t: number) => {
        if (i > 0) tl.to(q(".ff-cap")[i - 1], { autoAlpha: 0, y: -10, duration: 0.4, ease: "power2.in" }, t);
        tl.to(q(".ff-cap")[i], { autoAlpha: 1, y: 0, duration: 0.7 }, t + 0.35);
      };
      const camera = (cx: number, cy: number, s: number, t: number, d = 1.6) =>
        tl.to(cam, { ...camAt(cx, cy, s), duration: d, ease: "power3.inOut" }, t);
      // A terminal line slides in; your lines type out.
      const say = (id: string, t: number) => {
        tl.to(ln(id), { autoAlpha: 1, y: 0, duration: 0.5 }, t);
        const typed = q(`[data-ln="${id}"][data-who="you"] .ff-txt`);
        if (typed.length) {
          const n = typed[0].textContent?.length ?? 10;
          tl.fromTo(typed, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: n * 0.04, ease: `steps(${n})`, immediateRender: false }, t + 0.1);
        }
      };
      const ring = (t: number) =>
        tl.to(q(".ff-ring"), { autoAlpha: 1, duration: 0.25, ease: "power2.out" }, t)
          .to(q(".ff-ring"), { autoAlpha: 0, duration: 0.9, ease: "power2.in" }, t + 0.3);

      // 1 · the clients folder opens; existing clients branch out.
      caption(0, 0.1);
      pop("clients", 0.3);
      draw("clients", "lumen", 1.3);
      draw("clients", "north", 1.65);
      pop("lumen", 2.1);
      pop("north", 2.45);

      // 2 · a call comes in and prints its transcript; the session reads it,
      //     guesses the client, and you confirm.
      caption(1, 3.6);
      camera(820, 440, 0.92, 3.7);
      tl.to(q(".ff-call"), { autoAlpha: 1, x: CALL.x, duration: 1.1, ease: "expo.out" }, 4.0);
      tl.to(session, { autoAlpha: 1, scale: 1, duration: 0.9, ease: "back.out(1.4)" }, 4.5);
      tl.set(q(".ff-transcript"), { autoAlpha: 1 }, 5.0)
        .to(q(".ff-transcript"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power2.out" }, 5.0);
      q(".ff-tline").forEach((el, i) => {
        const n = el.textContent?.length ?? 20;
        tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: n * 0.03, ease: `steps(${n})` }, 5.3 + i * 0.6);
      });
      tl.to(q(".ff-transcript"), { y: SES_CALL.y - 60, scale: 0.3, autoAlpha: 0, duration: 0.8, ease: "power3.in" }, 7.2);
      ring(7.9);
      say("a1", 8.0);
      say("a2", 8.6);
      say("a3", 9.3);
      say("a4", 10.2);
      say("a5", 11.0);

      // 3 · confirmed: Acme, its projects folder, the dated job.
      caption(2, 11.6);
      tl.to(session, { autoAlpha: 0, y: SES_CALL.y + 80, scale: 0.92, duration: 0.7, ease: "power2.in" }, 11.7);
      tl.to(q(".ff-call"), { autoAlpha: 0, y: CALL.y - 50, duration: 0.6, ease: "power2.in" }, 11.7);
      draw("clients", "acme", 12.2);
      pop("acme", 13.0);
      tl.to(q('[data-ff="acme"] .ff-glow'), { autoAlpha: 1, scale: 1, duration: 0.8 }, 13.1);
      camera(950, 450, 1.05, 13.4);
      draw("acme", "projects", 14.1);
      pop("projects", 14.9);
      draw("projects", "job", 15.4);
      pop("job", 16.2);
      tl.to(q('[data-ff="job"] .ff-glow'), { autoAlpha: 1, scale: 1, duration: 0.8 }, 16.3);

      // 4 · ask for a proposal; it asks what to cover; you pick; it drafts.
      caption(3, 17.3);
      camera(1900, 470, 0.85, 17.4, 1.8);
      tl.set(q(".ff-group-a"), { autoAlpha: 0 }, 17.4)
        .set(session, { x: SES.x, y: SES.y + 60, scale: 0.92 }, 17.4);
      pop("templates", 18.1);
      tl.to(session, { autoAlpha: 1, y: SES.y, scale: 1, duration: 0.9, ease: "back.out(1.4)" }, 18.3);
      draw("job", "session", 18.5);
      say("b1", 19.4);
      say("b2", 20.8);
      tl.to(ln("chips"), { autoAlpha: 1, y: 0, duration: 0.4 }, 21.2)
        .to(q(".ff-chip"), { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.1, ease: "back.out(2)" }, 21.3);
      q('.ff-chip[data-pick="true"]').forEach((chip, i) =>
        tl.to(chip, { backgroundColor: "#d2ae78", color: "#1d1b18", scale: 1.06, duration: 0.25, ease: "power2.out" }, 22.1 + i * 0.4)
          .to(chip, { scale: 1, duration: 0.3, ease: "power2.out" }, 22.35 + i * 0.4),
      );
      say("b4", 23.5);
      draw("session", "draft", 23.5);
      pop("draft", 24.3);
      say("b5", 25.1);
      tl.to(q('[data-ff="draft"] .ff-check'), { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" }, 26.4);

      // 5 · the template flows in from _templates; the filled PDF comes out.
      caption(4, 26.7);
      say("b6", 26.9);
      draw("templates", "session", 26.9, 0.9);
      const flow = line("templates", "session");
      const flowLen = flow.getTotalLength();
      q(".ff-flow").forEach((dot, i) => {
        const st = { p: 0 };
        tl.fromTo(st, { p: 0 }, {
          p: 1, duration: 0.75, ease: "none", repeat: 2, immediateRender: false,
          onUpdate: () => {
            const pt = flow.getPointAtLength(st.p * flowLen);
            dot.setAttribute("cx", String(pt.x));
            dot.setAttribute("cy", String(pt.y));
            dot.style.opacity = String(Math.sin(st.p * Math.PI));
          },
        }, 27.8 + i * 0.19);
      });
      ring(30.2);
      say("b7", 30.4);
      draw("session", "pdf", 30.4);
      pop("pdf", 31.2);
      tl.to(q(".ff-field"), { autoAlpha: 1, x: 0, duration: 0.45, stagger: 0.28, ease: "power2.out" }, 31.8);
      tl.to(q(".ff-spark"), { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.1, ease: "back.out(2.5)" }, 32.5)
        .to(q(".ff-spark"), { autoAlpha: 0, scale: 0.4, rotate: 40, duration: 0.6, stagger: 0.1, ease: "power2.in" }, 33.3);

      // 6 · pull back to the whole record; the board pops in.
      caption(5, 33.8);
      camera(1325, 262, 0.53, 33.9, 2);
      tl.to(q(".ff-board"), { autoAlpha: 1, y: 0, duration: 0.8 }, 35.4)
        .to(q(".ff-row"), { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.15 }, 35.7);

      // Hold, then fade out before the loop restarts.
      tl.to(q(".ff-world, .ff-board, .ff-cap"), { autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 39.5);

      // Paint the opening frame now, so nothing shows before the first play.
      tl.progress(0.0005).pause();

      ScrollTrigger.create({
        trigger: root,
        start: "top 85%",
        end: "bottom 15%",
        onToggle: (self) => (self.isActive ? tl.play() : tl.pause()),
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      className="ff"
      aria-label="Animation of Quil filing a client call and making a proposal PDF"
      role="img"
    >
      <div ref={stageRef} className="ff-stage">
        <div className="ff-scale">
          <div className="ff-world">
            <div className="ff-cam">
              <svg className="ff-links" viewBox="0 0 2800 1000" width={2800} height={1000} aria-hidden="true">
                {LINKS.map(([a, b, v]) => (
                  <path key={`${a}-${b}`} className="ff-link" data-link={`${a}-${b}`} d={path(a, b, v)} />
                ))}
                {Array.from({ length: FLOW_DOTS }, (_, i) => (
                  <circle key={i} className="ff-flow" r={9} />
                ))}
              </svg>

              {ITEMS.map((it) => (
                <div key={it.id} className="ff-at" data-ff={it.id}>
                  <div className="ff-inner">
                    {it.kind === "folder" ? (
                      <>
                        {it.hot && <span className="ff-glow" />}
                        <GlassFolder />
                      </>
                    ) : (
                      <Paper ext={it.ext} big={it.big} check={it.check} />
                    )}
                    <span className="ff-label">{it.label}</span>
                  </div>
                </div>
              ))}

              {/* The incoming call, and the transcript it prints. */}
              <div className="ff-call">
                <span className="ff-call-icon">
                  <svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
                </span>
                <span className="ff-wave">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 137) % 600}ms` }} />)}</span>
              </div>
              <div className="ff-transcript">
                <p className="ff-transcript-head">transcript</p>
                {TRANSCRIPT_LINES.map((t) => <p key={t} className="ff-tline">{t}</p>)}
              </div>

              {/* Claude Code and Quil, working together in one session. */}
              <div className="ff-session">
                <span className="ff-ring" />
                <div className="ff-session-bar">
                  <span className="ff-mark ff-mark-claude">
                    <svg viewBox="0 0 24 24"><path d={CLAUDE_MARK} /></svg>
                  </span>
                  <span className="ff-x">×</span>
                  <span className="ff-mark">
                    <Image src="/images/quil-logo.png" width={40} height={40} alt="" />
                  </span>
                  <span className="ff-session-title">Claude Code · Quil</span>
                </div>
                <div className="ff-term">
                  <div className="ff-group ff-group-a">
                    {TERM_A.map((l) => <TermLine key={l.id} line={l} />)}
                  </div>
                  <div className="ff-group ff-group-b">
                    {TERM_B.slice(0, 2).map((l) => <TermLine key={l.id} line={l} />)}
                    <p className="ff-ln ff-chips" data-ln="chips">
                      <span className="ff-who" />
                      {CHIPS.map((c) => <span key={c.label} className="ff-chip" data-pick={String(c.pick)}>{c.label}</span>)}
                    </p>
                    {TERM_B.slice(2).map((l) => <TermLine key={l.id} line={l} />)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ff-board" aria-hidden="true">
          <p className="ff-board-head">STATUS.md</p>
          {BOARD.map((r) => (
            <p key={r[0]} className="ff-row"><span>{r[0]}</span><span>{r[1]}</span><b>{r[2]}</b></p>
          ))}
        </div>

        <div className="ff-caps" aria-hidden="true">
          {CAPTIONS.map((c) => <p key={c} className="ff-cap">{c}</p>)}
        </div>
      </div>
    </div>
  );
}

function TermLine({ line }: { line: Line }) {
  return (
    <p className="ff-ln" data-ln={line.id} data-who={line.who}>
      <span className="ff-who">
        {line.who === "you" ? <UserRound strokeWidth={2.25} /> : line.who === "ok" ? "✓" : "●"}
      </span>
      <span className="ff-txt">{line.text}</span>
    </p>
  );
}

/** After the owner's reference: dark back panel, ruled sheets, frosted front flap. */
function GlassFolder() {
  return (
    <div className="ff-folder">
      <span className="ff-back" />
      <span className="ff-sheet ff-sheet-a"><i /><i /><i /><i /></span>
      <span className="ff-sheet ff-sheet-b"><i /><i /><i /><i /><i /></span>
      <span className="ff-sheet ff-sheet-c"><i /><i /><i /><i /></span>
      <span className="ff-front" />
    </div>
  );
}

function Paper({ ext, big, check }: { ext: string; big?: boolean; check?: boolean }) {
  return (
    <div className="ff-paper" data-ext={ext} data-big={big ? "" : undefined}>
      <span className="ff-page">
        {big ? PDF_FIELDS.map((f) => <b key={f} className="ff-field">{f}</b>) : null}
        <i /><i /><i />{!big && <><i /><i /></>}
      </span>
      <span className="ff-ext">.{ext}</span>
      {check && <span className="ff-check">✓</span>}
      {big && (
        <>
          <svg className="ff-spark" style={{ left: "-14%", top: "-8%" }} viewBox="0 0 20 20"><path d="M10 0C10.8 6.4 13.6 9.2 20 10 13.6 10.8 10.8 13.6 10 20 9.2 13.6 6.4 10.8 0 10 6.4 9.2 9.2 6.4 10 0Z" /></svg>
          <svg className="ff-spark" style={{ right: "-16%", top: "18%" }} viewBox="0 0 20 20"><path d="M10 0C10.8 6.4 13.6 9.2 20 10 13.6 10.8 10.8 13.6 10 20 9.2 13.6 6.4 10.8 0 10 6.4 9.2 9.2 6.4 10 0Z" /></svg>
          <svg className="ff-spark" style={{ left: "8%", bottom: "-12%" }} viewBox="0 0 20 20"><path d="M10 0C10.8 6.4 13.6 9.2 20 10 13.6 10.8 10.8 13.6 10 20 9.2 13.6 6.4 10.8 0 10 6.4 9.2 9.2 6.4 10 0Z" /></svg>
        </>
      )}
    </div>
  );
}
