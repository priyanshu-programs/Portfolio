/** Shared positioning for metadata fallbacks and the reviewed CMS refresh. */
export const SEO_TITLE =
  "Priyanshu Roy — AI Systems & Custom Development";

export const SEO_DESCRIPTION =
  "I help businesses integrate AI systems that reduce repetitive work and build a digital presence that strengthens their brand.";

export const PERSON_JOB_TITLE = "AI Operator & Full Stack Developer";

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
