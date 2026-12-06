import type { ShaderPreset } from "@/components/ui/ShaderBackground";

/**
 * Animated backgrounds for a project's card: the grid tile on /work and the
 * cursor-following hover card on /work and the home page. Keyed by Sanity slug.
 * A project listed here draws the shader over its card colour; the Sanity
 * colour stays underneath as the fallback (before WebGL starts, or without it).
 *
 * Presets are copied from each product's own site so the card wears its brand.
 */
const CARD_SHADERS: Record<string, ShaderPreset> = {
  // Quil's "How it works" section background (quil-site BrandWave "stage"),
  // unchanged except for speed: about 2x the original (-0.55), so the card
  // visibly moves. Owner tried a brighter re-tune and preferred this palette.
  quil: {
    colors: ["#d2ae78", "#c58aa7", "#6b5fa6", "#2d3d6b", "#191b2e", "#121110"],
    direction: 0,
    scale: 1.8,
    intensity: 0.55,
    warp: 0.06,
    drift: 0.12,
    brightness: -0.08,
    vignette: 0,
    grain: 0.06,
    oklab: true,
    timeScale: -1.12,
  },
};

export function cardShaderFor(slug?: string): ShaderPreset | undefined {
  return slug ? CARD_SHADERS[slug] : undefined;
}
