"use client";

import { useEffect, useRef } from "react";

/**
 * The porthole's background: an original single-hue shader of slow currents
 * running left to right, like what's moving through the pipe. Domain-warped
 * value noise, stretched along x so it reads as flow rather than smoke, mapped
 * from a warm near-black into Quil gold (#d2ae78), with a little grain.
 *
 * Cheap by design: one WebGL1 quad drawn at ~40% of CSS size (soft fields
 * upscale invisibly), capped at 30fps, created only near the viewport, paused
 * offscreen and in hidden tabs, and a single still frame for reduced motion.
 * Without WebGL the canvas stays transparent and the board's own fill shows.
 */

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;
uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
  float v=0.,a=.5;
  for(int k=0;k<4;k++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}
  return v;
}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=vec2(uv.x*r.x/r.y,uv.y)*vec2(1.1,2.6);
  float s=t*.045;
  vec2 q=vec2(fbm(p+vec2(-s,0.)),fbm(p+vec2(5.2,1.3)+vec2(-s*.7,s*.2)));
  float f=fbm(p+1.6*q+vec2(-s*1.4,0.));
  float band=smoothstep(.3,.78,f)*(.6+.55*q.y);
  vec3 lo=vec3(.07,.062,.052);
  vec3 gold=vec3(.824,.682,.471);
  vec3 c=mix(lo,gold*.42,band);
  c+=gold*.06*smoothstep(.62,.95,f);
  float vig=smoothstep(1.25,.35,length(uv-.5));
  c*=.78+.22*vig;
  c+=(h(gl_FragCoord.xy+t)-.5)*.018;
  gl_FragColor=vec4(c,1.);
}`;

const SCALE = 0.4;
const FRAME_MS = 1000 / 30;

export default function FlowField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    let raf = 0;
    let last = 0;
    let start = 0;
    let inView = false;
    let uRes: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const size = () => {
      if (!gl) return;
      const w = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      const hgt = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      if (canvas.width !== w || canvas.height !== hgt) {
        canvas.width = w;
        canvas.height = hgt;
        gl.viewport(0, 0, w, hgt);
        gl.uniform2f(uRes, w, hgt);
      }
    };

    const draw = (now: number) => {
      if (!gl) return;
      gl.uniform1f(uTime, still.matches ? 12 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      raf = 0;
      if (!inView || document.hidden) return;
      if (now - last >= FRAME_MS) {
        last = now;
        draw(now);
      }
      if (!still.matches) raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (!raf && gl && inView && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const init = () => {
      gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
      if (!gl) return;
      const sh = (type: number, src: string) => {
        const s = gl!.createShader(type)!;
        gl!.shaderSource(s, src);
        gl!.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl = null;
        return;
      }
      gl.useProgram(prog);
      // One oversized triangle covers the screen.
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uRes = gl.getUniformLocation(prog, "r");
      uTime = gl.getUniformLocation(prog, "t");
      start = performance.now();
      size();
      canvas.dataset.ready = "";
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        if (inView && !gl) init();
        if (inView) {
          size();
          draw(performance.now());
          kick();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      size();
      if (gl) draw(performance.now());
    });
    ro.observe(canvas);

    const onVisibility = () => kick();
    document.addEventListener("visibilitychange", onVisibility);
    still.addEventListener("change", kick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      still.removeEventListener("change", kick);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      gl = null;
    };
  }, []);

  return <canvas ref={ref} className="qp-flow" aria-hidden="true" />;
}
