/** Shared positioning for metadata fallbacks and the reviewed CMS refresh. */
export const SEO_TITLE =
  "Priyanshu Roy — AI Operator & Full Stack Developer";

export const SEO_DESCRIPTION =
  "I help businesses integrate AI systems that reduce repetitive work and build a digital presence that strengthens their brand.";

export const PERSON_JOB_TITLE = "AI Operator & Full Stack Developer";

/**
 * Profiles that identify the owner but aren't shown as social links on the
 * site. They join the CMS socials in the Person schema's `sameAs`, which is
 * how search engines and AI tell this Priyanshu Roy from the namesakes.
 */
export const EXTRA_SAME_AS = [
  "https://github.com/priyanshu-programs",
  "https://www.wikidata.org/wiki/Q142338814",
];

/** CMS social links plus EXTRA_SAME_AS, de-duplicated. */
export function personSameAs(socials?: { href?: string }[] | null): string[] {
  const hrefs = (socials ?? []).map((s) => s.href).filter((h): h is string => !!h);
  return [...new Set([...hrefs, ...EXTRA_SAME_AS])];
}

/** Describe the portfolio contribution rather than repeating a client's tagline. */
export function caseStudyDescription(
  project: { title?: string; services?: string; category?: string },
  author: string,
) {
  // 120–160 characters: Bing flags shorter ones as thin, Google truncates
  // longer ones. Leads with the entity so the snippet quotes cleanly.
  const title = project.title?.trim() || "Project";
  const services = project.services?.trim();
  const category = project.category?.trim();
  const what = services
    ? `${services}${category ? ` for a ${category} client` : ""}`
    : category ?? "";
  return `${title} case study by ${author}, AI operator and full stack developer${
    what ? `: ${what}` : ""
  }.`;
}
