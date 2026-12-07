import type { ReactNode } from "react";
import QuilCover from "./quil/QuilCover";
import {
  QuilChapters,
  QuilDecisions,
  QuilGetStarted,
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
  /** Desktop column split for the rule strip and overview, as a
   *  grid-template-columns value. Default 1:1. */
  columns?: string;
  /** Overrides for the overview's summary heading (default: section-heading
   *  size, capped at 22ch). For a narrow left column. */
  summary?: { fontSize?: string; maxWidth?: string; lineHeight?: number };
};

const EXTRAS: Record<string, CaseStudyExtras> = {
  quil: {
    cover: <QuilCover />,
    // 1:2, after stateofaidesign.com: narrow left (summary, chapter list),
    // wide right for the text.
    columns: "minmax(0, 1fr) minmax(0, 2fr)",
    // The 1:2 left column is narrow, so the summary is set as an intro
    // paragraph (~4-5 lines) rather than a full-size heading (~7 lines).
    summary: {
      fontSize: "clamp(1.375rem, 1.75vw, calc(2rem * var(--fluid-scale)))",
      maxWidth: "none",
      lineHeight: 1.25,
    },
    // One chapter rail runs beside all four sections, so they share a slot.
    // Quil has no gallery; if it gets one, it renders after these.
    afterOverview: (
      <QuilChapters>
        <QuilPipeline />
        <QuilDecisions />
        <QuilUnderTheHood />
        <QuilGetStarted />
      </QuilChapters>
    ),
  },
};

export function caseStudyExtrasFor(slug?: string): CaseStudyExtras {
  return (slug && EXTRAS[slug]) || {};
}
