/** Shared positioning for metadata fallbacks and the reviewed CMS refresh. */
export const SEO_TITLE =
  "Priyanshu Roy — AI Integration, Web Development & Design";

export const SEO_DESCRIPTION =
  "I build AI integrations and business workflows that reduce repetitive work, alongside custom websites, apps, branding, and SEO, AEO, and GEO.";

export const PERSON_JOB_TITLE = "Full Stack Developer & AI Operator";

/** Describe the portfolio contribution rather than repeating a client's tagline. */
export function caseStudyDescription(
  project: { title?: string; services?: string; category?: string },
  author: string,
) {
  const title = project.title?.trim() || "Project";
  const details = [project.services, project.category]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" · ");
  return `${title}${details ? ` — ${details}` : ""}. A case study by ${author}.`;
}
