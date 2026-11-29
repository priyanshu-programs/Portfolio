"use client";

/* Animated line drawings for the three service cards: design canvas and code
   (Design Engineering), browser → server → database (Full Stack), work flowing
   through an AI chip (AI Automation).

   Each drawing is a pure function of time that returns SVG markup, written
   straight into the node so nothing re-renders 60 times a second. The markup is
   built only from the constants in this file. The loop runs only while the
   drawing is on screen; reduced motion gets one still frame. */

import { useEffect, useRef } from "react";

export type ServiceFigureKind = "design" | "stack" | "automation";

const LOOP_SECONDS = 6;
const STILL_FRAME = 2.9;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

/* non-scaling-stroke keeps hairlines at the same weight however small the card. */
const NS = 'vector-effect="non-scaling-stroke"';
const L = (d: string, a = "") => `<path d="${d}" ${NS} ${a}/>`;
const R = (x: number, y: number, w: number, h: number, r = 0, a = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${NS} ${a}/>`;
const C = (x: number, y: number, r: number, a = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" ${NS} ${a}/>`;
const fill = (o = 1) => `fill="currentColor" fill-opacity="${o}"`;
const TEXT = 'stroke="none" fill="currentColor"';
const SANS = `${TEXT} style="font-family:var(--font-manrope-stack);font-weight:500"`;
const MONO = `${TEXT} style="font-family:ui-monospace,Consolas,monospace"`;
const tx = (x: number, y: number, s: string, size: number, a: string) =>
  `<text x="${x}" y="${y}" font-size="${size}" ${a}>${s}</text>`;
const cursor = (x: number, y: number) =>
  `<path transform="translate(${x} ${y}) scale(.75)" d="M0 0l0 22 6-5 4 10 5-2-4-10 8 0z" fill="currentColor" stroke="none"/>`;

/* The layer selected on the canvas is the line of code beside it. */
const design = (t: number) => {
  let s =
    R(2, 18, 90, 124, 5) + R(106, 18, 92, 124, 5) + L("M2 32H92M106 32H198", 'opacity=".5"');
  s += tx(9, 28, "Design", 7.5, SANS) + tx(113, 28, "Code", 7.5, SANS);
  // canvas: a small page
  s += R(14, 42, 66, 38, 3) + C(28, 54, 4.5) + L("M14 76l20-18 14 12 9-8 23 18");
  s += L("M14 92h48", 'stroke-width="4"') + L("M14 101h62M14 107h40", 'opacity=".45"');
  s += R(14, 117, 36, 13, 6.5, fill());
  // editor
  const code: [string, number, number][] = [
    ["&lt;Card&gt;", 113, 47],
    ["&lt;Image /&gt;", 119, 62],
    ["&lt;Title /&gt;", 119, 96],
    ["&lt;Button /&gt;", 119, 126],
    ["&lt;/Card&gt;", 113, 137],
  ];
  // [x, y, w, h, code row]
  const selections = [
    [12, 40, 70, 42, 1],
    [12, 86, 52, 12, 2],
    [12, 115, 40, 17, 3],
  ];
  const i = Math.floor(t / 2) % 3;
  const u = ease(prog(t % 2, 0, 0.45));
  const from = selections[(i + 2) % 3];
  const to = selections[i];
  const [x, y, w, h] = [0, 1, 2, 3].map((k) => from[k] + (to[k] - from[k]) * u);
  const active = to[4];
  const rowY = code[active][2];
  s += R(110, rowY - 9, 84, 13, 3, `${fill(0.16 * u)} stroke="none"`);
  code.forEach(([text, cx, cy], k) => {
    s += tx(cx, cy, text, 9, `${MONO} opacity="${k === active ? 1 : 0.55}"`);
  });
  // selection box with handles, and the link across
  s += R(x, y, w, h, 0, 'stroke-width="1.6"');
  for (const [hx, hy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    s += R(hx - 2.5, hy - 2.5, 5, 5, 0, fill());
  }
  const ly = rowY - 3;
  s += L(
    `M${x + w} ${y + h / 2}C100 ${y + h / 2} 98 ${ly} 110 ${ly}`,
    `stroke-dasharray="2 3" opacity="${u}"`,
  );
  return s + cursor(x + w - 4, y + h - 4);
};

/* Interface, server, database, left to right: a request goes across and the
   answer comes back. Two round trips per loop. */
const stack = (t: number) => {
  const p = (t % 3) / 3;
  const go = prog(p, 0.02, 0.4);
  const back = prog(p, 0.52, 0.9);
  const atServer = (p > 0.13 && p < 0.29) || (p > 0.63 && p < 0.79);
  const atDb = p > 0.4 && p < 0.52;
  const arrived = p > 0.9 || p < 0.02;
  // browser
  let s = R(0, 48, 72, 64, 5) + L("M0 59H72") + [6, 12, 18].map((x) => C(x, 53.5, 1.6, fill())).join("");
  s += R(7, 66, 27, 23, 2, arrived ? fill(0.18) : "");
  s += L("M41 70h24M41 78h24M41 86h15", 'opacity=".7"') + R(7, 96, 26, 8, 4, fill(arrived ? 1 : 0.25));
  // server
  [57, 74, 91].forEach((y, k) => {
    const blink = atServer && (Math.floor(t * 12) + k) % 3;
    s += R(90, y, 42, 12, 2, atServer ? fill(0.14) : "");
    s += C(97, y + 6, 1.8, fill(blink ? 1 : 0.35)) + L(`M110 ${y + 6}h15`, 'opacity=".5"');
  });
  // database
  s += `<ellipse cx="174" cy="60" rx="24" ry="7" ${NS} ${atDb ? fill(0.4) : ""}/>`;
  s += L("M150 60v40c0 4 11 7 24 7s24-3 24-7V60");
  s += [73.5, 87].map((y) => L(`M150 ${y}c0 4 11 7 24 7s24-3 24-7`)).join("");
  // wires, and a packet that passes behind the server
  s += L("M72 80H90M132 80H150", 'stroke-dasharray="2 3" opacity=".7"');
  const inGap = (x: number) => x < 90 || x > 132;
  const gx = 72 + 78 * go;
  const bx = 150 - 78 * back;
  if (go > 0 && go < 1 && inGap(gx)) s += C(gx, 80, 3.4, fill());
  if (back > 0 && back < 1 && inGap(bx)) s += R(bx - 3.5, 76.5, 7, 7, 1, fill());
  return s;
};

const bezier = (p0: number, p1: number, p2: number, p3: number, u: number) => {
  const v = 1 - u;
  return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
};

/* Work arrives, the AI handles it, finished work leaves, again and again. */
const automation = (t: number) => {
  const mail = (y: number) => R(9, y - 8, 22, 16, 2) + L(`M9 ${y - 6}l11 8 11-8`);
  const chat = (y: number) =>
    L(`M9 ${y - 9}h22v14h-12l-6 5v-5h-4Z`) + L(`M14 ${y - 4}h12M14 ${y}h8`, 'opacity=".6"');
  const doc = (y: number) =>
    L(`M11 ${y - 11}h12l6 6v16h-18Z`) +
    L(`M15 ${y - 2}h10M15 ${y + 3}h10M15 ${y + 7}h6`, 'opacity=".6"');
  const inputs = [mail, chat, doc];
  let s = "";
  let busy = false;
  [30, 80, 130].forEach((y, i) => {
    const q = ((t + i * 0.66) % 2) / 2; // each lane runs its own 2s cycle
    const a = prog(q, 0, 0.4);
    const b = prog(q, 0.55, 0.9);
    const done = q > 0.9 || q < 0.25;
    if (q > 0.38 && q < 0.58) busy = true;
    s += C(20, y, 18, 'opacity=".35"') + inputs[i](y);
    s += L(`M38 ${y}C58 ${y} 54 80 74 80M126 80C146 80 142 ${y} 162 ${y}`, 'opacity=".4"');
    if (a > 0 && a < 1) s += C(bezier(38, 58, 54, 74, a), bezier(y, y, 80, 80, a), 3, fill());
    if (b > 0 && b < 1) s += C(bezier(126, 146, 142, 162, b), bezier(80, 80, y, y, b), 3, fill());
    s += C(178, y, 15, done ? fill() : 'opacity=".5"');
    s += L(
      `M171 ${y}l5 5 9-10`,
      done ? 'style="stroke:var(--figure-bg)" stroke-width="2.2"' : 'opacity=".35"',
    );
  });
  // the AI chip
  for (const k of [-14, 0, 14]) s += L(`M${100 + k} 54v-9M${100 + k} 106v9`);
  s += R(74, 54, 52, 52, 9, busy ? fill(0.2) : "") + R(80, 60, 40, 40, 5, 'opacity=".45"');
  s += tx(100, 86, "AI", 17, `${SANS} text-anchor="middle"`);
  // runs on repeat
  const angle = (t / LOOP_SECONDS) * 720;
  s += `<g transform="rotate(${angle} 100 142)">${L(
    "M108 142a8 8 0 1 1-3-6.2M105 130.5v5.5h-5.5",
    'stroke-width="1.4"',
  )}</g>`;
  return s;
};

/* Each viewBox is cropped to its drawing so it renders as large as the card allows. */
const FIGURES: Record<ServiceFigureKind, { viewBox: string; draw: (t: number) => string }> = {
  design: { viewBox: "0 16 200 130", draw: design },
  stack: { viewBox: "-1 44 202 72", draw: stack },
  automation: { viewBox: "0 10 196 144", draw: automation },
};

export default function ServiceFigure({
  kind,
  background,
  className,
}: {
  kind: ServiceFigureKind;
  /** The card colour, used for marks cut out of a solid shape. */
  background: string;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const { viewBox, draw } = FIGURES[kind];

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;

    const paint = (t: number) => {
      svg.innerHTML = draw(t);
    };
    paint(STILL_FRAME);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last: number | null = null;
    let t = 0;
    const tick = (now: number) => {
      if (last !== null) t = (t + Math.min(0.1, (now - last) / 1000)) % LOOP_SECONDS;
      last = now;
      paint(t);
      frame = requestAnimationFrame(tick);
    };

    // The hidden layout tree (mobile vs desktop) never intersects, so never runs.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = null;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(svg);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [draw]);

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className={className}
      style={{ "--figure-bg": background } as React.CSSProperties}
    />
  );
}
