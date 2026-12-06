import "server-only";
import { cache } from "react";
import { sanityClient, warnUnconfigured } from "./client";
import {
  caseStudyBySlugQuery,
  workSitemapQuery,
  workSlugsQuery,
} from "./queries";
import { createImageResolver, type RawImageAsset } from "./image";
import type { CaseStudyContent, CoverSlide, GalleryItem, ProjectRef } from "./types";
import { videoEmbedUrl } from "@/lib/videoEmbed";

/**
 * Tighter than getSiteContent's 8s, deliberately — in production.
 *
 * `dynamicParams` is true, so a slug published since the last deploy renders on
 * demand — and because that render happens inside an already-started view
 * transition, the reader is watching a held frame of the previous page for its
 * whole duration. Untimed, that wait was unbounded (measured at 8.5s against a
 * cold miss). A Sanity CDN query that hasn't answered in 2.5s is not going to
 * rescue the navigation; failing through to notFound() is the better outcome.
 *
 * That budget assumes `useCdn: true` (see client.ts), which only holds in
 * production — `next dev` reads directly from api.sanity.io, uncached and
 * slower, with no reader mid-view-transition to protect. Without the extra
 * room, routine dev-mode latency aborts the fetch and silently 404s a case
 * study that exists fine in Sanity.
 */
const CASE_STUDY_FETCH_TIMEOUT_MS =
  process.env.NODE_ENV === "production" ? 2_500 : 8_000;

/**
 * Server-only fetch of a single case study, mirroring getSiteContent: images
 * resolve to CDN URL strings and the request carries the same `site-content`
 * cache tag, so the existing Sanity webhook (/api/revalidate) already
 * invalidates case studies.
 *
 * Unlike getSiteContent it does *not* swallow failures. That function's null
 * degrades to each consumer's hardcoded copy; this one's null becomes
 * notFound(), which a build will cache. Null here therefore means only "no
 * such published project"; a fetch failure throws. See the catch below.
 *
 * Deliberately separate from siteContentQuery — that query runs in the root
 * layout on every route, and full project bodies there would bloat every page.
 */
export const getCaseStudy = cache(
  async (slug: string): Promise<CaseStudyContent | null> => {
    if (!sanityClient) {
      warnUnconfigured(`getCaseStudy(${slug})`);
      return null;
    }

    try {
      const raw = await sanityClient.fetch<RawResult>(
        caseStudyBySlugQuery,
        { slug },
        {
          next: { tags: ["site-content"], revalidate: 60 },
          signal: AbortSignal.timeout(CASE_STUDY_FETCH_TIMEOUT_MS),
        }
      );

      if (!raw?.project) {
        // The only null that means "this project does not exist". Logged
        // because it is otherwise the one 404 path that leaves no trace: a
        // slug filtered out by `visible: false` / `comingSoon: true` looks
        // identical to a typo'd URL from the console.
        console.warn(
          `[sanity] getCaseStudy(${slug}): no published project matched ` +
            `(check the document's \`visible\` and \`comingSoon\` flags).`
        );
        return null;
      }
      return normalize(raw, slug);
    } catch (error) {
      /**
       * Deliberately rethrown rather than folded into `return null`.
       *
       * The route turns null into notFound(). During a build or an ISR
       * revalidation that 404 is written to disk and served from then on, so
       * swallowing a transient fetch failure here permanently caches a 404 for
       * a project that exists — which is exactly how a prerendered
       * `slipped out of frame` shell once shipped for a live case study.
       *
       * Throwing keeps the failure uncached: the render errors, nothing is
       * committed to the cache, and the next request retries. An error page
       * for a project that exists is recoverable; a cached 404 is not.
       */
      console.error(`[sanity] getCaseStudy(${slug}) failed:`, error);
      throw error;
    }
  }
);

/**
 * Slugs for generateStaticParams. Empty array when Sanity isn't configured.
 *
 * Deliberately untimed, unlike getCaseStudy above. This runs only at build
 * time with nobody waiting on a frame, and its catch returns [] — so a
 * timeout here would not degrade gracefully, it would ship a deploy with zero
 * prerendered case studies and push every one of them onto the on-demand path.
 * Waiting is the correct behaviour when the cost of giving up is that high.
 */
export const getWorkSlugs = cache(async (): Promise<string[]> => {
  if (!sanityClient) {
    warnUnconfigured("getWorkSlugs");
    return [];
  }

  try {
    const slugs = await sanityClient.fetch<(string | null)[]>(
      workSlugsQuery,
      {},
      { next: { tags: ["site-content"], revalidate: 60 } }
    );
    return slugs?.filter((s): s is string => Boolean(s)) ?? [];
  } catch (error) {
    console.error("[sanity] getWorkSlugs failed:", error);
    return [];
  }
});

/** One sitemap row: the route's slug and the date its content last changed. */
export interface WorkSitemapEntry {
  slug: string;
  updatedAt?: string;
}

/**
 * Slugs plus `_updatedAt` for the sitemap. Same failure posture as
 * getWorkSlugs: [] on error, so an unreachable Sanity degrades to a
 * static-routes-only sitemap rather than a failed build.
 *
 * Separate from getWorkSlugs because the sitemap needs a date and
 * generateStaticParams needs a bare string — widening the shared one would make
 * every build pay for a field it discards.
 */
export const getWorkSitemapEntries = cache(
  async (): Promise<WorkSitemapEntry[]> => {
    if (!sanityClient) {
      warnUnconfigured("getWorkSitemapEntries");
      return [];
    }

    try {
      const rows = await sanityClient.fetch<
        { slug?: string | null; _updatedAt?: string | null }[]
      >(workSitemapQuery, {}, { next: { tags: ["site-content"], revalidate: 60 } });

      return (rows ?? [])
        .filter((row): row is { slug: string; _updatedAt?: string } =>
          Boolean(row?.slug)
        )
        .map(({ slug, _updatedAt }) => ({
          slug,
          updatedAt: _updatedAt ?? undefined,
        }));
    } catch (error) {
      console.error("[sanity] getWorkSitemapEntries failed:", error);
      return [];
    }
  }
);

interface RawProject {
  title?: string;
  slug?: string;
  category?: string;
  services?: string;
  year?: string;
  _createdAt?: string;
  _updatedAt?: string;
  summary?: string;
  liveUrl?: string;
  cover?: unknown;
  coverSlides?: {
    _type?: string;
    _key?: string;
    image?: unknown;
    alt?: string;
    url?: string;
    poster?: unknown;
    videoFile?: string;
  }[];
  challenge?: string[];
  approach?: string[];
  galleryHeading?: string;
  gallerySubheading?: string;
  gallery?: { image?: unknown; caption?: string; alt?: string }[];
  pageBg?: string;
  accent?: string;
  galleryBg?: string;
}

interface RawOrderedItem extends Omit<ProjectRef, "thumbnail" | "cover"> {
  thumbnail?: unknown;
  cover?: unknown;
}

interface RawResult {
  project?: RawProject | null;
  ordered?: RawOrderedItem[] | null;
  imageAssets?: RawImageAsset[] | null;
}

function normalize(raw: RawResult, slug: string): CaseStudyContent {
  const project = raw.project!;
  const ordered = raw.ordered ?? [];
  // Same URLs as before; the resolver also notes each one's blur preview.
  const { resolve: buildImageUrl, blur } = createImageResolver(raw.imageAssets);

  const gallery: GalleryItem[] = (project.gallery ?? [])
    .map((item) => ({
      image: buildImageUrl(item.image, 1400),
      caption: item.caption,
      alt: item.alt?.trim() || undefined,
    }))
    // A slide whose asset failed to resolve would render as an empty card.
    .filter((item) => Boolean(item.image));

  const coverSlides: CoverSlide[] = [];
  (project.coverSlides ?? []).forEach((slide, i) => {
    const key = slide._key ?? String(i);
    const alt = slide.alt?.trim() || undefined;
    if (slide._type === "coverImageSlide") {
      const image = buildImageUrl(slide.image, 2000);
      if (image) coverSlides.push({ kind: "image", key, image, alt });
      return;
    }
    if (slide._type === "coverVideoSlide") {
      const poster = buildImageUrl(slide.poster, 2000);
      // An upload wins over a link; the Studio says so.
      if (slide.videoFile) {
        coverSlides.push({ kind: "video", key, src: slide.videoFile, poster, alt });
        return;
      }
      const url = slide.url?.trim();
      if (!url) return;
      const embed = videoEmbedUrl(url);
      coverSlides.push(
        embed
          ? { kind: "video", key, embed, poster, alt }
          : { kind: "video", key, src: url, poster, alt }
      );
    }
  });
  const firstImageSlide = coverSlides.find((s) => s.kind === "image");

  return {
    title: project.title,
    slug: project.slug ?? slug,
    category: project.category,
    services: project.services,
    year: project.year,
    // Renamed off the underscore prefix so the public CaseStudyContent shape
    // stays free of Sanity's internal field naming.
    createdAt: project._createdAt,
    updatedAt: project._updatedAt,
    summary: project.summary,
    liveUrl: project.liveUrl,
    // Falls back to the first image slide so JSON-LD and link previews keep
    // an image when an editor fills only Cover Slides.
    cover:
      buildImageUrl(project.cover, 2000) ??
      (firstImageSlide?.kind === "image" ? firstImageSlide.image : undefined),
    coverSlides,
    // Drop blank paragraphs so an empty array entry doesn't leave a gap.
    challenge: project.challenge?.filter((p) => p?.trim()),
    approach: project.approach?.filter((p) => p?.trim()),
    galleryHeading: project.galleryHeading,
    gallerySubheading: project.gallerySubheading,
    gallery,
    pageBg: project.pageBg,
    accent: project.accent,
    galleryBg: project.galleryBg,
    next: resolveNext(ordered, slug, buildImageUrl),
    blur,
  };
}

/** The following project in display order, wrapping past the last one. */
function resolveNext(
  ordered: RawOrderedItem[],
  slug: string,
  buildImageUrl: ReturnType<typeof createImageResolver>["resolve"]
): ProjectRef | undefined {
  if (ordered.length < 2) return undefined;

  const index = ordered.findIndex((p) => p.slug === slug);
  if (index === -1) return undefined;

  // Both images are pulled out of the spread because RawOrderedItem types them
  // as `unknown` — spreading would conflict with the `string` fields assigned
  // below.
  const { cover, thumbnail, ...next } = ordered[(index + 1) % ordered.length];
  return {
    ...next,
    // Falls back to the case study's own Cover Image when Thumbnail is
    // unset, since editors always fill in Cover but may not know Thumbnail
    // is also used for this sneak-peek card.
    thumbnail: buildImageUrl(thumbnail ?? cover, 900),
    // 2000 to match the destination page's own cover (see normalize above): the
    // foot-of-page peek renders this at full gutter width as a 16/10 hero, so
    // the 900px thumbnail size would visibly soften. Falls back to Thumbnail
    // for the inverse gap.
    cover: buildImageUrl(cover ?? thumbnail, 2000),
  };
}
