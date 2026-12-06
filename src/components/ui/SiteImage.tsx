"use client";

import Image, { type ImageLoader, type ImageProps } from "next/image";
import { createContext, useContext, useMemo } from "react";
import { LOCAL_BLUR } from "@/lib/localBlur";

/* ── Blur previews ────────────────────────────────────────────────────────────
   Image URL → Sanity's ~20px blurred preview of it. Filled on the server by
   createImageResolver (src/lib/sanity/image.ts) and handed down here, so every
   CMS image can paint a blurred stand-in while the real file downloads instead
   of leaving its box empty. Nested providers merge, so a page with its own
   images (a case study) adds to the site-wide set rather than replacing it. */

// Seeded with the /public images the site always shows (generated file).
const BlurContext = createContext<Record<string, string>>(LOCAL_BLUR);

export function ImageBlurProvider({
  map,
  children,
}: {
  map: Record<string, string> | undefined;
  children: React.ReactNode;
}) {
  const parent = useContext(BlurContext);
  const value = useMemo(
    () => (map ? { ...parent, ...map } : parent),
    [parent, map]
  );
  return <BlurContext.Provider value={value}>{children}</BlurContext.Provider>;
}

/** Image URL → blur preview, for places that render a plain <img>. */
export function useBlurMap(): Record<string, string> {
  return useContext(BlurContext);
}

/* ── Sanity loader ────────────────────────────────────────────────────────────
   Sanity's CDN already resizes and re-encodes (auto=format → AVIF/WebP), so
   routing its images through Next's optimizer did the work twice: Next
   downloaded the Sanity file, then re-encoded it to AVIF on first request,
   which is slow, and every new width paid that again. This asks Sanity for the
   width the browser picked, straight from its CDN.

   The `w` buildImageUrl chose stays the ceiling: Next's optimizer never
   enlarged past its source, so capping keeps file sizes where they were.
   `fit=max` stops Sanity upscaling a small original. Only `q` is replaced, and
   only where the URL already had one: a `compress: false` URL (badges) has no
   q or auto, and stays lossless. */

const SANITY_CDN = "https://cdn.sanity.io/";

const sanityLoader: ImageLoader = ({ src, width, quality }) => {
  const url = new URL(src);
  const cap = Number(url.searchParams.get("w"));
  url.searchParams.set("w", String(cap > 0 ? Math.min(width, cap) : width));
  if (url.searchParams.has("q")) url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("fit", "max");
  return url.href;
};

type SiteImageProps = ImageProps & {
  /** Skip the blur preview, e.g. for a cut-out or an image that is never seen loading. */
  noBlur?: boolean;
};

/**
 * next/image with two additions, both automatic:
 * - a blurred preview while it loads (Sanity images with a preview, and
 *   static imports, which Next gives a preview at build time);
 * - Sanity images load straight from Sanity's CDN (see sanityLoader).
 * Everything else behaves exactly like next/image.
 */
export default function SiteImage({ noBlur, ...props }: SiteImageProps) {
  const blurMap = useContext(BlurContext);
  const { src } = props;

  const extra: Partial<ImageProps> = {};

  if (typeof src === "string") {
    if (src.startsWith(SANITY_CDN) && !props.loader && !props.unoptimized) {
      extra.loader = sanityLoader;
    }
    const lqip = blurMap[src];
    if (!noBlur && lqip && props.placeholder === undefined) {
      extra.placeholder = "blur";
      extra.blurDataURL = lqip;
    }
  } else if (
    !noBlur &&
    props.placeholder === undefined &&
    typeof src === "object" &&
    "blurDataURL" in src &&
    src.blurDataURL
  ) {
    // Static import: Next generated the preview at build time.
    extra.placeholder = "blur";
  }

  // eslint-disable-next-line jsx-a11y/alt-text -- alt is passed through in props
  return <Image {...props} {...extra} />;
}
