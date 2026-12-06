import type { ReactNode } from "react";
import QuilCover from "./quil/QuilCover";
import {
  QuilDecisions,
  QuilNowNext,
  QuilPipeline,
  QuilUnderTheHood,
} from "./quil/QuilCaseStudy";

/**
 * Custom sections for one project's case study, keyed by Sanity slug. Each
 * slot renders at a fixed point in CaseStudy.tsx; a project with no entry
 * renders exactly as before. Add a project here to give it its own format.
 */
export type CaseStudyExtras = {
  /** Replaces the Sanity cover image under the title (e.g. an animated cover). */
  cover?: ReactNode;
  /** Under the cover's rule strip, before the overview. */
  afterCover?: ReactNode;
  /** After the summary / challenge / approach overview. */
  afterOverview?: ReactNode;
  /** After the gallery, before the next-project panel. */
  afterGallery?: ReactNode;
};

const EXTRAS: Record<string, CaseStudyExtras> = {
  quil: {
    cover: <QuilCover />,
    afterOverview: (
      <>
        <QuilPipeline />
        <QuilDecisions />
      </>
    ),
    afterGallery: (
      <>
        <QuilUnderTheHood />
        <QuilNowNext />
      </>
    ),
  },
};

export function caseStudyExtrasFor(slug?: string): CaseStudyExtras {
  return (slug && EXTRAS[slug]) || {};
}
