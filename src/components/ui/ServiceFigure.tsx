"use client";

/* Animated line drawings for the three service cards: design canvas and code
   (Design Engineering), browser → server → database (Full Stack), work flowing
   through an AI chip (AI Automation).

   Each drawing is a pure function of time that returns SVG markup. Frames are
   reconciled into persistent elements so static text and geometry are not
   discarded and laid out again on every tick. The markup is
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

/* The layer selected on the canvas is the line of code beside it. `w` is the
   drawing width: the two panels sit on the card's margins and widen to fill. */
const design = (t: number, w: number) => {
  const panel = (w - 14) / 2;
  const right = w - panel;
  const k = (panel - 24) / 66; // canvas contents stretch with their panel
  const X = (x: number) => 12 + x * k;
  let s = R(0, 18, panel, 124, 5) + R(right, 18, panel, 124, 5);
  s += L(`M0 32H${panel}M${right} 32H${w}`, 'opacity=".5"');
  s += tx(7, 28, "Design", 7.5, SANS) + tx(right + 7, 28, "Code", 7.5, SANS);
  // canvas: a small page
  s += R(X(2), 42, 66 * k, 38, 3) + C(X(16), 54, 4.5);
  s += L(`M${X(2)} 76L${X(22)} 58L${X(36)} 70L${X(45)} 62L${X(68)} 80`);
  s += L(`M${X(2)} 92H${X(50)}`, 'stroke-width="4"');
  s += L(`M${X(2)} 101H${X(64)}M${X(2)} 107H${X(42)}`, 'opacity=".45"');
  s += R(X(2), 117, 36 * k, 13, 6.5, fill());
  // editor
  const code: [string, number, number][] = [
    ["&lt;Card&gt;", 7, 47],
    ["&lt;Image /&gt;", 13, 62],
    ["&lt;Title /&gt;", 13, 96],
    ["&lt;Button /&gt;", 13, 126],
    ["&lt;/Card&gt;", 7, 137],
  ];
  // [x, y, w, h, code row]
  const selections = [
    [X(0), 40, 70 * k, 42, 1],
    [X(0), 86, 52 * k, 12, 2],
    [X(0), 115, 40 * k, 17, 3],
  ];
  const i = Math.floor(t / 2) % 3;
  const u = ease(prog(t % 2, 0, 0.45));
  const from = selections[(i + 2) % 3];
  const to = selections[i];
  const [x, y, sw, sh] = [0, 1, 2, 3].map((n) => from[n] + (to[n] - from[n]) * u);
  const active = to[4];
  const rowY = code[active][2];
  s += R(right + 4, rowY - 9, panel - 8, 13, 3, `${fill(0.16 * u)} stroke="none"`);
  code.forEach(([text, cx, cy], n) => {
    s += tx(right + cx, cy, text, 9, `${MONO} opacity="${n === active ? 1 : 0.55}"`);
  });
  // selection box with handles, and the link across
  s += R(x, y, sw, sh, 0, 'stroke-width="1.6"');
  for (const [hx, hy] of [[x, y], [x + sw, y], [x, y + sh], [x + sw, y + sh]]) {
    s += R(hx - 2.5, hy - 2.5, 5, 5, 0, fill());
  }
  const ly = rowY - 3;
  const end = right + 4;
  const mid = (x + sw + end) / 2;
  s += L(
    `M${x + sw} ${y + sh / 2}C${mid} ${y + sh / 2} ${mid} ${ly} ${end} ${ly}`,
    `stroke-dasharray="2 3" opacity="${u}"`,
  );
  return s + cursor(x + sw - 4, y + sh - 4);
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
  s += C(gx, 80, 3.4, `${fill()} opacity="${go > 0 && go < 1 && inGap(gx) ? 1 : 0}"`);
  s += R(bx - 3.5, 76.5, 7, 7, 1, `${fill()} opacity="${back > 0 && back < 1 && inGap(bx) ? 1 : 0}"`);
  return s;
};

const bezier = (p0: number, p1: number, p2: number, p3: number, u: number) => {
  const v = 1 - u;
  return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
};

/* Work arrives, the AI handles it, finished work leaves, again and again.
   Inputs sit on the left margin, results on the right, the chip between. */
const automation = (t: number, w: number) => {
  const mail = (y: number) => R(7, y - 8, 22, 16, 2) + L(`M7 ${y - 6}l11 8 11-8`);
  const chat = (y: number) =>
    L(`M7 ${y - 9}h22v14h-12l-6 5v-5h-4Z`) + L(`M12 ${y - 4}h12M12 ${y}h8`, 'opacity=".6"');
  const doc = (y: number) =>
    L(`M9 ${y - 11}h12l6 6v16h-18Z`) +
    L(`M13 ${y - 2}h10M13 ${y + 3}h10M13 ${y + 7}h6`, 'opacity=".6"');
  const inputs = [mail, chat, doc];
  const mid = w / 2;
  const chipL = mid - 26;
  const chipR = mid + 26;
  const inX = 36; // where the wires leave the inputs
  const outX = w - 31; // and reach the results
  const tick = w - 15;
  const c1 = inX + (chipL - inX) * 0.55;
  const c2 = inX + (chipL - inX) * 0.45;
  const d1 = chipR + (outX - chipR) * 0.55;
  const d2 = chipR + (outX - chipR) * 0.45;
  let s = "";
  let busy = false;
  [30, 80, 130].forEach((y, i) => {
    const q = ((t + i * 0.66) % 2) / 2; // each lane runs its own 2s cycle
    const a = prog(q, 0, 0.4);
    const b = prog(q, 0.55, 0.9);
    const done = q > 0.9 || q < 0.25;
    if (q > 0.38 && q < 0.58) busy = true;
    s += C(18, y, 18, 'opacity=".35"') + inputs[i](y);
    s += L(
      `M${inX} ${y}C${c1} ${y} ${c2} 80 ${chipL} 80M${chipR} 80C${d1} 80 ${d2} ${y} ${outX} ${y}`,
      'opacity=".4"',
    );
    s += C(bezier(inX, c1, c2, chipL, a), bezier(y, y, 80, 80, a), 3, `${fill()} opacity="${a > 0 && a < 1 ? 1 : 0}"`);
    s += C(bezier(chipR, d1, d2, outX, b), bezier(80, 80, y, y, b), 3, `${fill()} opacity="${b > 0 && b < 1 ? 1 : 0}"`);
    s += C(tick, y, 15, done ? fill() : 'opacity=".5"');
    s += L(
      `M${tick - 7} ${y}l5 5 9-10`,
      done ? 'style="stroke:var(--figure-bg)" stroke-width="2.2"' : 'opacity=".35"',
    );
  });
  // the AI chip
  for (const k of [-14, 0, 14]) s += L(`M${mid + k} 54v-9M${mid + k} 106v9`);
  s += R(chipL, 54, 52, 52, 9, busy ? fill(0.2) : "") + R(mid - 20, 60, 40, 40, 5, 'opacity=".45"');
  s += tx(mid, 86, "AI", 17, `${SANS} text-anchor="middle"`);
  // runs on repeat
  const angle = (t / LOOP_SECONDS) * 720;
  s += `<g transform="rotate(${angle} ${mid} 142)">${L(
    `M${mid + 8} 142a8 8 0 1 1-3-6.2M${mid + 5} 130.5v5.5h-5.5`,
    'stroke-width="1.4"',
  )}</g>`;
  return s;
};

/* The viewBox is cropped to the drawing vertically. Horizontally it is either
   fixed, or follows the element's shape (between the two widths) so the drawing
   reaches both sides of the card. */
const FIGURES: Record<
  ServiceFigureKind,
  {
    top: number;
    height: number;
    minWidth: number;
    maxWidth: number;
    draw: (t: number, width: number) => string;
  }
> = {
  design: { top: 16, height: 130, minWidth: 196, maxWidth: 300, draw: design },
  stack: { top: 44, height: 72, minWidth: 200, maxWidth: 200, draw: stack },
  automation: { top: 10, height: 144, minWidth: 196, maxWidth: 300, draw: automation },
};

/** Both trees come exclusively from the fixed, local drawing functions above.
 * Keep the live tree intact; only changed attributes and text need updating. */
function updateSvgFrame(current: Element, next: Element) {
  for (let i = 0; i < next.children.length; i++) {
    const incoming = next.children[i];
    const existing = current.children[i];
    if (!existing) {
      current.appendChild(incoming.cloneNode(true));
      continue;
    }
    if (existing.tagName !== incoming.tagName) {
      current.replaceChild(incoming.cloneNode(true), existing);
      continue;
    }
    for (const attr of Array.from(existing.attributes)) {
      if (!incoming.hasAttribute(attr.name)) existing.removeAttribute(attr.name);
    }
    for (const attr of Array.from(incoming.attributes)) {
      if (existing.getAttribute(attr.name) !== attr.value) existing.setAttribute(attr.name, attr.value);
    }
    if (incoming.children.length) updateSvgFrame(existing, incoming);
    else if (existing.textContent !== incoming.textContent) existing.textContent = incoming.textContent;
  }
  while (current.children.length > next.children.length) current.lastElementChild?.remove();
}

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
  const { top, height, minWidth, maxWidth, draw } = FIGURES[kind];

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;

    let width = minWidth;
    let shown = STILL_FRAME;
    let previousMarkup = "";
    const nextFrame = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const paint = (t: number) => {
      shown = t;
      const markup = draw(t, width);
      if (markup === previousMarkup) return;
      nextFrame.innerHTML = markup;
      updateSvgFrame(svg, nextFrame);
      previousMarkup = markup;
    };
    const fit = () => {
      const box = svg.getBoundingClientRect();
      const natural = box.height ? (height * box.width) / box.height : minWidth;
      width = Math.min(maxWidth, Math.max(minWidth, natural));
      // one unit of slack each side so edge strokes are not clipped
      svg.setAttribute("viewBox", `-1 ${top} ${width + 2} ${height}`);
      paint(shown);
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(svg);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => resize.disconnect();
    }

    let frame = 0;
    let last: number | null = null;
    let paintedFrame = -1;
    let t = 0;
    const tick = (now: number) => {
      if (last !== null) t = (t + Math.min(0.1, (now - last) / 1000)) % LOOP_SECONDS;
      last = now;
      // High-refresh phones need not rebuild even the detached frame at 120Hz.
      // Time still advances every tick, so this changes cost, not playback speed.
      const nextPaint = Math.floor(now * 0.06);
      if (nextPaint !== paintedFrame) {
        paint(t);
        paintedFrame = nextPaint;
      }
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
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [draw, top, height, minWidth, maxWidth]);

  return (
    <svg
      ref={ref}
      data-figure={kind}
      viewBox={`-1 ${top} ${minWidth + 2} ${height}`}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className={className}
      style={{ "--figure-bg": background } as React.CSSProperties}
    />
  );
}
