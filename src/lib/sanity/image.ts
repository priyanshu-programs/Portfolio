import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";
import { projectId, dataset } from "./client";

const builder = projectId
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

/**
 * Resolve a Sanity image reference to a CDN URL string at a given width.
 * Returns undefined when the source is empty or Sanity isn't configured, so
 * callers can fall back to their local `/images/...` asset.
 */
export function buildImageUrl(
  source: unknown,
  width = 1200,
  options?: { compress?: boolean }
): string | undefined {
  if (!builder || !source) return undefined;
  try {
    const img = builder.image(source as SanityImageSource).width(width);
    if (options?.compress === false) {
      return img.url();
    }
    return img.auto("format").quality(85).url();
  } catch {
    return undefined;
  }
}

/** One row of the `imageAssets` projection in the content queries. */
export interface RawImageAsset {
  _id?: string;
  lqip?: string | null;
}

/** Resolved image URL → Sanity's ~20px blurred preview of it (a data URL). */
export type BlurMap = Record<string, string>;

function assetRef(source: unknown): string | undefined {
  const asset = (source as { asset?: { _ref?: unknown } } | null)?.asset;
  return typeof asset?._ref === "string" ? asset._ref : undefined;
}

/**
 * buildImageUrl plus a record of each resolved URL's blur preview, so the page
 * can paint a blurred stand-in while the real image downloads instead of an
 * empty box.
 *
 * Previews come from Sanity's own `metadata.lqip`, generated on upload, so they
 * cost no extra request. The query only returns them for opaque assets: on a
 * cut-out (transparent PNG) the blur would fill the whole frame as a smudged
 * rectangle behind the subject, which looks worse than an empty box.
 */
export function createImageResolver(assets: RawImageAsset[] | null | undefined) {
  const lqipByAsset = new Map<string, string>();
  for (const a of assets ?? []) {
    if (a?._id && a.lqip) lqipByAsset.set(a._id, a.lqip);
  }

  const blur: BlurMap = {};

  function resolve(
    source: unknown,
    width?: number,
    options?: { compress?: boolean }
  ): string | undefined {
    const url = buildImageUrl(source, width, options);
    const ref = assetRef(source);
    const lqip = ref ? lqipByAsset.get(ref) : undefined;
    if (url && lqip) blur[url] = lqip;
    return url;
  }

  return { resolve, blur };
}
