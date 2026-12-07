import "server-only";
import { cache } from "react";
import { sanityClient, warnUnconfigured } from "./client";
import { buildImageUrl } from "./image";

/** One card on /free, normalised for rendering. */
export interface Freebie {
  _id: string;
  title: string;
  /** Anchor id on /free, the target of a "Replaced by" note. */
  slug: string;
  oneLiner?: string;
  image?: string;
  /** /work/<slug>, or undefined if the referenced case study has no slug. */
  caseStudyHref?: string;
  /** The case study's slug: picks its /work card shader and animated cover. */
  caseStudySlug?: string;
  /** The case study's /work card colour, behind the preview window. */
  caseStudyBg?: string;
  secondaryLinks: { label: string; url: string }[];
  dateAdded?: string;
  status: "available" | "replaced";
  replacedBy?: { title: string; slug: string };
}

interface RawFreebie {
  _id: string;
  title?: string | null;
  slug?: string | null;
  oneLiner?: string | null;
  image?: unknown;
  caseStudySlug?: string | null;
  caseStudyBg?: string | null;
  caseStudyImage?: unknown;
  secondaryLinks?: { label?: string | null; url?: string | null }[] | null;
  dateAdded?: string | null;
  status?: string | null;
  replacedBy?: { title?: string | null; slug?: string | null } | null;
}

/**
 * `order` first when set (lowest at the top), then newest `dateAdded`. The
 * client reads published documents only, so a draft freebie never shows.
 */
const freebiesQuery = /* groq */ `
  *[_type == "freebie" && defined(slug.current)]
    | order(coalesce(order, 1e9) asc, dateAdded desc, _createdAt desc) {
      _id,
      title,
      "slug": slug.current,
      oneLiner,
      image,
      "caseStudySlug": caseStudy->slug.current,
      "caseStudyBg": coalesce(caseStudy->hoverBg.hex, caseStudy->bgColor),
      "caseStudyImage": coalesce(caseStudy->hoverImage, caseStudy->thumbnail),
      secondaryLinks[]{ label, url },
      dateAdded,
      status,
      "replacedBy": replacedBy->{ title, "slug": slug.current }
    }
`;

/**
 * Every freebie for /free. Same cache tag as the rest of the site, so the
 * existing /api/revalidate webhook refreshes it on publish.
 *
 * A fetch failure throws rather than returning []: during revalidation that
 * keeps the last good page instead of caching an empty shelf.
 */
export const getFreebies = cache(async (): Promise<Freebie[]> => {
  if (!sanityClient) {
    warnUnconfigured("getFreebies");
    return [];
  }

  const rows = await sanityClient.fetch<RawFreebie[]>(
    freebiesQuery,
    {},
    { next: { tags: ["site-content"], revalidate: 60 } }
  );

  return (rows ?? [])
    .filter((row): row is RawFreebie & { slug: string } => Boolean(row?.slug))
    .map((row) => ({
      _id: row._id,
      title: row.title?.trim() || row.slug,
      slug: row.slug,
      oneLiner: row.oneLiner?.trim() || undefined,
      // Falls back to the case study's own /work card image.
      image: buildImageUrl(row.image ?? row.caseStudyImage, 1600),
      caseStudyHref: row.caseStudySlug ? `/work/${row.caseStudySlug}` : undefined,
      caseStudySlug: row.caseStudySlug ?? undefined,
      caseStudyBg: row.caseStudyBg ?? undefined,
      secondaryLinks: (row.secondaryLinks ?? [])
        .filter((l): l is { label: string; url: string } =>
          Boolean(l?.label?.trim() && l?.url?.trim())
        )
        .map((l) => ({ label: l.label.trim(), url: l.url.trim() })),
      dateAdded: row.dateAdded ?? undefined,
      status: row.status === "replaced" ? "replaced" : "available",
      replacedBy:
        row.status === "replaced" && row.replacedBy?.slug
          ? {
              title: row.replacedBy.title?.trim() || row.replacedBy.slug,
              slug: row.replacedBy.slug,
            }
          : undefined,
    }));
});
