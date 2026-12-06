"use client";

/*
 * ShaderBackground: adapted from the 21st.dev Shader Builder "Waves" component.
 * Zero dependencies: one WebGL1 canvas that fills its parent.
 *
 * Changes from the original:
 *  - Presets are passed in as props (colours as hex) so each section can look different.
 *  - u_paramA (unused by the original "Waves" shade) is now the band direction in radians,
 *    so a preset can run its colour bands vertical, horizontal or diagonal.
 *  - Performance: renders at a fraction of CSS size (soft gradients upscale invisibly),
 *    capped at 30fps, created only when near the viewport, paused offscreen / in hidden
 *    tabs, a single still frame for reduced motion, and the 5-tap blur defaults off.
 *  - Cursor interaction removed (it was disabled in the original preset).
 */

import { useEffect, useRef } from "react";

const VERT = `attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec3 u_colors[8];
uniform vec4 u_scene;      // resolution.xy, time, colour count
uniform vec4 u_shape;      // scale, intensity, direction (radians), warp
uniform vec4 u_surface;    // detail, contrast, brightness, saturation
uniform vec4 u_finish;     // hue, vignette, blur, grain
uniform vec4 u_transform;  // seed, rotation, drift, OKLab toggle
uniform vec4 u_space;      // offset.xy, unused

#define u_resolution u_scene.xy
#define u_time u_scene.z
#define u_colorCount u_scene.w
#define u_scale u_shape.x
#define u_intensity u_shape.y
#define u_direction u_shape.z
#define u_warp u_shape.w
#define u_detail u_surface.x
#define u_contrast u_surface.y
#define u_brightness u_surface.z
#define u_saturation u_surface.w
#define u_hue u_finish.x
#define u_vignette u_finish.y
#define u_blur u_finish.z
#define u_grain u_finish.w
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define u_seed u_transform.x
#else
#define u_seed mod(u_transform.x, 31.0)
#endif
#define u_rotate u_transform.y
#define u_drift u_transform.z
#define u_oklab u_transform.w
#define u_offset u_space.xy

float hash21(vec2 p) {
#ifndef GL_FRAGMENT_PRECISION_HIGH
  p = mod(p, 31.0);
#endif
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.0, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
vec3 linToOklab(vec3 c) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(max(l, 0.0), 1.0 / 3.0);
  m = pow(max(m, 0.0), 1.0 / 3.0);
  s = pow(max(s, 0.0), 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}
vec3 oklabToLin(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}
vec3 mixColour(vec3 a, vec3 b, float t) {
  if (u_oklab > 0.5) {
    vec3 la = linToOklab(srgbToLinear(a));
    vec3 lb = linToOklab(srgbToLinear(b));
    return clamp(linearToSrgb(oklabToLin(mix(la, lb, t))), 0.0, 1.0);
  }
  return mix(a, b, t);
}

vec3 palette(float x) {
  float n = max(u_colorCount - 1.0, 1.0);
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 col = u_colors[0];
  for (int i = 0; i < 7; i++) {
    if (float(i) < n)
      col = mixColour(col, u_colors[i + 1], smoothstep(0.0, 1.0, clamp(f - float(i), 0.0, 1.0)));
  }
  return col;
}

vec3 hueRotate(vec3 col, float a) {
  const mat3 toYIQ = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
  const mat3 toRGB = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
  vec3 yiq = toYIQ * col;
  float ca = cos(a), sa = sin(a);
  yiq = vec3(yiq.x, yiq.y * ca - yiq.z * sa, yiq.y * sa + yiq.z * ca);
  return toRGB * yiq;
}

// "Waves": colour bands along u_direction, rippled across it and roughened by noise.
// Direction 0 reproduces the original (bands stacked bottom to top).
vec3 shade(vec2 uv, vec2 p, float t) {
  vec2 d = vec2(sin(u_direction), cos(u_direction));
  vec2 c = uv - 0.5;
  float along = dot(c, d) + 0.5;
  float across = dot(c, vec2(d.y, -d.x)) + 0.5;
  float y = along
    + sin(across * (3.0 + u_intensity * 9.0) + t * 0.8) * 0.08
    + (fbm(p * 2.0 + t * 0.1) - 0.5) * u_intensity * 0.6;
  return palette(y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 screenUv = uv;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
  uv = p * min(u_resolution.x, u_resolution.y) / u_resolution.xy + 0.5;
  p *= u_scale;
  if (abs(u_rotate) > 0.0001) {
    float cr = cos(u_rotate), sr = sin(u_rotate);
    p = mat2(cr, -sr, sr, cr) * p;
  }
  p += u_offset;
  if (u_drift > 0.0001)
    p += u_drift * vec2(sin(u_time * 0.31), cos(u_time * 0.23));
  if (u_warp > 0.0) {
    p += u_warp * (vec2(
      fbm(p * u_detail + u_seed),
      fbm(p * u_detail + vec2(5.2, 1.3))) - 0.5);
  }
  vec3 col;
  if (u_blur > 0.0) {
    float e = u_blur;
    float pe = e * u_scale;
    vec2 uvE = vec2(e) * min(u_resolution.x, u_resolution.y) / u_resolution.xy;
    col  = shade(uv, p, u_time) * 0.36;
    col += shade(uv + vec2(uvE.x, 0.0), p + vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv - vec2(uvE.x, 0.0), p - vec2(pe, 0.0), u_time) * 0.16;
    col += shade(uv + vec2(0.0, uvE.y), p + vec2(0.0, pe), u_time) * 0.16;
    col += shade(uv - vec2(0.0, uvE.y), p - vec2(0.0, pe), u_time) * 0.16;
  } else {
    col = shade(uv, p, u_time);
  }
  if (abs(u_contrast - 1.0) > 0.0001)
    col = (col - 0.5) * u_contrast + 0.5;
  if (abs(u_saturation - 1.0) > 0.0001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, u_saturation);
  }
  if (abs(u_hue) > 0.0001)
    col = hueRotate(col, u_hue);
  if (abs(u_brightness) > 0.0001)
    col += u_brightness;
  if (u_vignette > 0.0001) {
    float vd = length(screenUv - 0.5) * 1.41421356;
    col *= 1.0 - u_vignette * smoothstep(0.35, 1.0, vd);
  }
  if (u_grain > 0.0001)
    col += (grainHash(gl_FragCoord.xy + vec2(u_seed * 17.0, u_seed * 31.0)) - 0.5) * u_grain;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export type ShaderPreset = {
  /** 2 to 8 colours, darkest/coolest first */
  colors: string[];
  /** band direction in radians: 0 = bottom→top, π/2 = left→right, π = top→bottom */
  direction?: number;
  scale?: number;
  intensity?: number;
  warp?: number;
  detail?: number;
  contrast?: number;
  brightness?: number;
  saturation?: number;
  hue?: number;
  vignette?: number;
  /** 5-tap blur: costs 5× per pixel, keep 0 unless needed */
  blur?: number;
  grain?: number;
  seed?: number;
  rotate?: number;
  offsetX?: number;
  offsetY?: number;
  drift?: number;
  oklab?: boolean;
  /** negative runs the waves backwards */
  timeScale?: number;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Render at this fraction of CSS pixels: soft gradients upscale with no visible loss. */
const RENDER_SCALE = 0.5;
const MAX_PIXELS = 520_000;
const FRAME_MS = 1000 / 30;

const pendingContextReleases = new WeakMap<HTMLCanvasElement, number>();

export function ShaderBackground({ preset, className }: { preset: ShaderPreset; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const presetRef = useRef(preset);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let teardown: (() => void) | null = null;

    // Don't create a WebGL context until the canvas is about to be seen.
    const lazy = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !teardown) {
          lazy.disconnect();
          teardown = setup(canvas, presetRef.current);
        }
      },
      { rootMargin: "300px 0px" },
    );
    lazy.observe(canvas);

    return () => {
      lazy.disconnect();
      teardown?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%" }} />;
}

function setup(canvas: HTMLCanvasElement, u: ShaderPreset): (() => void) | null {
  const pendingRelease = pendingContextReleases.get(canvas);
  if (pendingRelease !== undefined) window.clearTimeout(pendingRelease);
  pendingContextReleases.delete(canvas);
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  const vertexShader = compile(gl.VERTEX_SHADER, VERT);
  const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const at = (n: string) => gl.getUniformLocation(program, n);
  const sceneLoc = at("u_scene");
  const colors = u.colors.slice(0, 8).map(hexToRgb);
  const colorCount = colors.length;
  while (colors.length < 8) colors.push(colors[colors.length - 1]);
  gl.uniform3fv(at("u_colors"), new Float32Array(colors.flat()));
  gl.uniform4f(at("u_shape"), u.scale ?? 2, u.intensity ?? 0.5, u.direction ?? 0, u.warp ?? 0.05);
  gl.uniform4f(at("u_surface"), u.detail ?? 1.5, u.contrast ?? 1, u.brightness ?? 0, u.saturation ?? 1);
  gl.uniform4f(at("u_finish"), u.hue ?? 0, u.vignette ?? 0.2, u.blur ?? 0, u.grain ?? 0.08);
  gl.uniform4f(at("u_transform"), u.seed ?? 4012, u.rotate ?? 0, u.drift ?? 0.1, u.oklab ? 1 : 0);
  gl.uniform4f(at("u_space"), u.offsetX ?? 0, u.offsetY ?? 0, 0, 0);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timeScale = u.timeScale ?? 0.6;
  const animated = !reduce && Math.abs(timeScale) > 0.0001;
  let raf = 0;
  let lastDraw = -Infinity;
  let visible = document.visibilityState === "visible";
  let inView = true;
  let disposed = false;
  const start = performance.now();
  // Reduced motion: a still frame partway into the cycle rather than t = 0.
  const stillTime = 7.3;

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = Math.max(1, Math.round(rect.width * dpr * RENDER_SCALE));
    let h = Math.max(1, Math.round(rect.height * dpr * RENDER_SCALE));
    const over = Math.sqrt(MAX_PIXELS / Math.max(1, w * h));
    if (over < 1) { w = Math.max(1, Math.round(w * over)); h = Math.max(1, Math.round(h * over)); }
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      return true;
    }
    return false;
  };

  const draw = (now: number) => {
    const t = animated ? ((now - start) / 1000) * timeScale : stillTime * Math.sign(timeScale || 1);
    gl.uniform4f(sceneLoc, canvas.width, canvas.height, t, colorCount);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    lastDraw = now;
  };

  const requestRender = () => {
    if (!disposed && visible && inView && raf === 0) raf = requestAnimationFrame(render);
  };

  function render(now: number) {
    raf = 0;
    if (disposed || !visible || !inView) return;
    if (now - lastDraw >= FRAME_MS - 1) draw(now);
    if (animated) requestRender();
  }

  const onResize = () => {
    // Resizing clears the canvas, so repaint straight away to avoid a blank frame.
    if (resizeCanvas()) draw(performance.now());
    requestRender();
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? true;
    if (inView) requestRender();
    else if (raf !== 0) { cancelAnimationFrame(raf); raf = 0; }
  });
  io.observe(canvas);
  const onVisibilityChange = () => {
    visible = document.visibilityState === "visible";
    if (visible) requestRender();
    else if (raf !== 0) { cancelAnimationFrame(raf); raf = 0; }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  resizeCanvas();
  draw(performance.now());
  requestRender();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    gl.deleteBuffer(buf);
    gl.deleteProgram(program);
    const releaseTimer = window.setTimeout(() => {
      if (pendingContextReleases.get(canvas) !== releaseTimer) return;
      pendingContextReleases.delete(canvas);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.width = 1;
      canvas.height = 1;
    }, 0);
    pendingContextReleases.set(canvas, releaseTimer);
  };
}
