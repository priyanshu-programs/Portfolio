import type { MetadataRoute } from "next";
import { getWorkSitemapEntries } from "@/lib/sanity/getCaseStudy";
import { absoluteUrl } from "@/lib/siteUrl";

/**
 * Matches the rest of the app's Sanity-backed routes: a project published in
 * the Studio should appear here without a redeploy, and the existing
 * /api/revalidate webhook already invalidates the `site-content` tag that
 * getWorkSlugs carries.
 */
export const revalidate = 60;

/** Matches the "Last updated" date printed on /privacy and /terms. */
const LEGAL_LAST_MODIFIED = new Date("2026-11-29");

/**
 * Reuses getWorkSitemapEntries — the same publishable filter
 * generateStaticParams uses for /work/[slug] — so the sitemap cannot drift from
 * the routes that actually render. It returns [] when Sanity is unreachable
 * rather than throwing, which degrades to a static-routes-only sitemap instead
 * of a failed build.
 *
 * No `changeFrequency` or `priority` on any entry: Google has said for years it
 * ignores both, and a file that only asserts what is actually read is easier to
 * trust than one padded with hints that aren't.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    // These pages combine code and several CMS documents. No single reliable
    // modification date is available, so leave the optional field absent.
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/work") },
    { url: absoluteUrl("/about") },
    { url: absoluteUrl("/services") },
    { url: absoluteUrl("/contact") },
    { url: absoluteUrl("/privacy"), lastModified: LEGAL_LAST_MODIFIED },
    { url: absoluteUrl("/terms"), lastModified: LEGAL_LAST_MODIFIED },
  ];

  const entries = await getWorkSitemapEntries();
  const caseStudies: MetadataRoute.Sitemap = entries.map(
    ({ slug, updatedAt }) => {
      const modified = updatedAt ? new Date(updatedAt) : undefined;
      return {
        url: absoluteUrl(`/work/${slug}`),
        ...(modified && Number.isFinite(modified.getTime())
          ? { lastModified: modified }
          : {}),
      };
    },
  );

  return [...staticRoutes, ...caseStudies];
}
