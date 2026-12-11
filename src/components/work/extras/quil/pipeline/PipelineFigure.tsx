"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown, UserRound } from "lucide-react";
import { SCENES } from "./scenes";
import FlowField from "./FlowField";
import "./pipeline.css";

/**
 * Quil's pipeline as a flat 2D pipe, after the owner's grey-pipework
 * reference. A tall track pins the panel while scroll walks six stages: the
 * porthole plays the active stage's scene (ported from the Quil site), the
 * caption carries its text, and a document token travels along the pipe
 * below. Stages you sign off are valves with a person icon; the wheel turns as
 * the document reaches them. A return pipe loops back to drafting for the
 * next document (contract, invoices).
 *
 * Clicking a stage scrolls the track to it, so the token runs through every
 * stage in between rather than jumping. A "keep scrolling" hint appears in the
 * porthole when the reader stops mid-pipeline.
 */

export type PipelineStage = { title: string; body: string; gate?: boolean };

// Pipe band geometry, in the band's 1000 × 250 viewBox.
const PIPE_Y = 112;
const CX = [175, 305, 435, 565, 695, 825];
const CH_W = 84;
const CH_H = 46;
const LEFT_X = 40;
const RIGHT_X = 960;
const LOOP_Y = 205;
const LOOP_FROM = 900; // leaves the main pipe after the last stage
const LOOP_TO = CX[3] + 30; // returns under the draft chamber
const GAUGE_X = 100;
const HIT_W = 110; // click target width per stage, in viewBox units

const SHORT = ["Template", "Call", "Client", "Draft", "Approve", "PDF"];

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

/** Token x for a continuous stage position s (0 = first chamber, 5 = last). */
function tokenX(s: number) {
  if (s <= 0) return LEFT_X + (CX[0] - LEFT_X) * clamp(1 + s);
  if (s >= CX.length - 1) return CX[CX.length - 1] + (RIGHT_X - CX[CX.length - 1]) * clamp(s - (CX.length - 1));
  const i = Math.floor(s);
  return CX[i] + (CX[i + 1] - CX[i]) * (s - i);
}

export default function PipelineFigure({ stages }: { stages: readonly PipelineStage[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<SVGGElement>(null);
  const needleRef = useRef<SVGLineElement>(null);
  const wheelRefs = useRef<(SVGGElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const [hint, setHint] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const n = stages.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let current = 0;
    let idle = 0;

    // Any movement hides the hint; it comes back after a pause, while the panel
    // is pinned and the document has stages left to go.
    const armHint = () => {
      setHint(false);
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const t = triggerRef.current;
        if (t?.isActive && current < n - 1) setHint(true);
      }, 1800);
    };

    const paint = (p: number) => {
      // Each stage owns an equal slice of the track; the token sits in a
      // chamber for the middle of its slice and travels between them.
      const s = p * n - 0.5;
      const index = Math.min(n - 1, Math.floor(p * n));
      if (index !== current) {
        current = index;
        setActive(index);
      }
      tokenRef.current?.setAttribute("transform", `translate(${tokenX(s).toFixed(1)} ${PIPE_Y})`);
      needleRef.current?.setAttribute("transform", `rotate(${(-120 + 240 * p).toFixed(1)} ${GAUGE_X} 52)`);
      stages.forEach((st, i) => {
        if (!st.gate) return;
        // The wheel turns as the document arrives at its valve.
        const turn = clamp(s - (i - 1)) * 180;
        wheelRefs.current[i]?.setAttribute("transform", `rotate(${turn.toFixed(1)} ${CX[i]} 34)`);
      });
    };

    paint(0);
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        paint(self.progress);
        armHint();
      },
      onRefresh: (self) => paint(self.progress),
      onToggle: armHint,
    });
    triggerRef.current = trigger;
    return () => {
      window.clearTimeout(idle);
      trigger.kill();
      triggerRef.current = null;
    };
  }, [n, stages]);

  /** Scroll to the middle of stage i's slice; the pipe plays every stage on the way. */
  const goTo = (i: number) => {
    const t = triggerRef.current;
    if (!t) return;
    const target = t.start + (t.end - t.start) * ((i + 0.5) / n);
    const steps = Math.abs(i - active);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = window.__lenis;
    if (lenis) {
      lenis.scrollTo(target, {
        immediate: reduce,
        // About half a second per stage, so each one is seen as it passes.
        duration: Math.min(3.2, 0.6 + 0.5 * steps),
        easing: (x: number) => -(Math.cos(Math.PI * x) - 1) / 2,
        force: true,
      });
    } else {
      window.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
    }
  };

  const stage = stages[active];

  return (
    <div
      ref={trackRef}
      className="qpf qpf-track"
      style={{ height: `calc(100svh + ${n * 75}svh)` }}
    >
      <div className="qpf-pin">
        <div className="qp-port" role="img" aria-label={`Stage ${active + 1} of ${n}: ${stage.title}`}>
          <FlowField />
          {SCENES.slice(0, n).map((Scene, i) => (
            <div key={i} className={`qp-art${i === active ? " is-active" : ""}`} aria-hidden="true">
              <Scene />
            </div>
          ))}
          <svg className="qp-bolts" aria-hidden="true"><rect /></svg>
          <p className={`qp-hint${hint ? " is-on" : ""}`} aria-hidden="true">
            {active === 0 ? "Scroll, or pick a stage" : "Keep scrolling"}
            <ChevronDown className="qp-hint-icon" width={14} height={14} strokeWidth={2.2} />
          </p>
        </div>

        <div className="qp-band-wrap">
          <PipeBand
            stages={stages}
            active={active}
            hover={hover}
            tokenRef={tokenRef}
            needleRef={needleRef}
            wheelRefs={wheelRefs}
          />
          {/* Click targets over each chamber and its label. */}
          {stages.map((st, i) => (
            <button
              key={st.title}
              type="button"
              className="qp-hit"
              style={{ left: `${((CX[i] - HIT_W / 2) / 10).toFixed(2)}%`, width: `${HIT_W / 10}%` }}
              aria-label={`Go to stage ${i + 1}: ${st.title}`}
              aria-current={i === active ? "step" : undefined}
              onClick={() => goTo(i)}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            />
          ))}
        </div>

        {/* Every caption is stacked in one cell, so the box holds the tallest
            and never jumps; the outgoing one fades out before the next fades in. */}
        <div className="qp-caption" aria-live="polite">
          {stages.map((st, i) => (
            <div key={st.title} className={`qp-cap${i === active ? " is-on" : ""}`} aria-hidden={i !== active}>
              <p className="qp-title">{st.title}</p>
              <p className="qp-body">{st.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PipeBand({
  stages,
  active,
  hover,
  tokenRef,
  needleRef,
  wheelRefs,
}: {
  stages: readonly PipelineStage[];
  active: number;
  hover: number | null;
  tokenRef: React.RefObject<SVGGElement | null>;
  needleRef: React.RefObject<SVGLineElement | null>;
  wheelRefs: React.RefObject<(SVGGElement | null)[]>;
}) {
  const top = PIPE_Y - CH_H / 2;
  return (
    <svg className="qp-band" viewBox="0 0 1000 250" aria-hidden="true">
      {/* Return loop: thin outlined pipe back to drafting for the next document. */}
      <path className="qp-thin-out" d={`M${LOOP_FROM} ${PIPE_Y} V${LOOP_Y} H${LOOP_TO} V${top + CH_H + 14}`} />
      <path className="qp-thin-in" d={`M${LOOP_FROM} ${PIPE_Y + 12} V${LOOP_Y} H${LOOP_TO} V${top + CH_H + 14}`} />
      <path className="qp-arrow" d={`M${LOOP_TO - 9} ${top + CH_H + 16} L${LOOP_TO} ${top + CH_H + 4} L${LOOP_TO + 9} ${top + CH_H + 16} Z`} />
      <text className="qp-loop-label" x={(LOOP_FROM + LOOP_TO) / 2} y={LOOP_Y + 32}>
        next document: contract, then invoices
      </text>

      {/* Main pipe: rises out of the porthole on the left, back into it on the right. */}
      <path className="qp-pipe" d={`M${LEFT_X} -12 V${PIPE_Y - 26} Q${LEFT_X} ${PIPE_Y} ${LEFT_X + 26} ${PIPE_Y} H${RIGHT_X - 26} Q${RIGHT_X} ${PIPE_Y} ${RIGHT_X} ${PIPE_Y - 26} V-12`} />
      {[LEFT_X, RIGHT_X].map((x) => (
        <g key={x}>
          <rect className="qp-flange" x={x - 18} y={20} width={36} height={10} />
          <circle className="qp-bolt" cx={x - 11} cy={25} r={2.2} />
          <circle className="qp-bolt" cx={x + 11} cy={25} r={2.2} />
        </g>
      ))}

      {/* Pressure gauge on the inlet. */}
      <rect className="qp-stem" x={GAUGE_X - 3} y={68} width={6} height={PIPE_Y - 68} />
      <circle className="qp-gauge-face" cx={GAUGE_X} cy={52} r={18} />
      {[-120, -60, 0, 60, 120].map((a) => (
        <line
          key={a}
          className="qp-gauge-tick"
          x1={GAUGE_X} y1={37} x2={GAUGE_X} y2={41}
          transform={`rotate(${a} ${GAUGE_X} 52)`}
        />
      ))}
      <line ref={needleRef} className="qp-needle" x1={GAUGE_X} y1={52} x2={GAUGE_X} y2={39} />

      {stages.map((st, i) => {
        const cx = CX[i];
        return (
          <g
            key={st.title}
            className="qp-stage"
            data-on={i === active ? "" : undefined}
            data-hover={i === hover && i !== active ? "" : undefined}
          >
            {st.gate && (
              <>
                <rect className="qp-stem" x={cx - 3} y={34} width={6} height={top - 34} />
                <g ref={(el) => { wheelRefs.current[i] = el; }} className="qp-wheel">
                  <circle className="qp-wheel-ring" cx={cx} cy={34} r={17} />
                  {[0, 60, 120].map((a) => (
                    <line key={a} className="qp-wheel-spoke" x1={cx - 17} y1={34} x2={cx + 17} y2={34} transform={`rotate(${a} ${cx} 34)`} />
                  ))}
                  <circle className="qp-stem" cx={cx} cy={34} r={4.5} />
                </g>
              </>
            )}
            {/* Flanges either side of the glass chamber. */}
            {[cx - CH_W / 2 - 6, cx + CH_W / 2 - 4].map((x) => (
              <g key={x}>
                <rect className="qp-flange" x={x} y={top - 8} width={10} height={CH_H + 16} />
                <circle className="qp-bolt" cx={x + 5} cy={top - 2} r={2} />
                <circle className="qp-bolt" cx={x + 5} cy={top + CH_H + 2} r={2} />
              </g>
            ))}
            <rect className="qp-chamber" x={cx - CH_W / 2 + 4} y={top} width={CH_W - 8} height={CH_H} />
            {st.gate ? (
              <UserRound className="qp-person" x={cx - 11} y={PIPE_Y - 11} width={22} height={22} strokeWidth={2} />
            ) : (
              <text className="qp-num" x={cx} y={PIPE_Y}>{String(i + 1).padStart(2, "0")}</text>
            )}
            <text className="qp-label" x={cx} y={top + CH_H + 34}>{SHORT[i] ?? st.title}</text>
          </g>
        );
      })}

      {/* The document travelling through. */}
      <g ref={tokenRef} className="qp-token">
        <g transform="translate(-8 -10)">
          <rect width={16} height={20} />
          <path d="M4 6h8M4 10h8M4 14h5" />
        </g>
      </g>
    </svg>
  );
}
