import type { ServiceFigureKind } from "@/components/ui/ServiceFigure";

/**
 * The /services page's facts, shared by the page (client) and its layout's
 * JSON-LD (server) so the two cannot say different things.
 *
 * Card titles and taglines are not here: they come from the same Sanity
 * `services.cards` the home-page deck uses, so the two pages always match.
 * Order matches that deck and its drawings: design, stack, automation.
 *
 * Timelines and the starting price were confirmed by the owner on 2026-11-30
 * and match the home-page FAQ. Design Engineering (two to three weeks) was
 * confirmed the same day.
 */
export type ServiceDetail = {
  /** Fallback title when the CMS has none; also the schema.org name. */
  name: string;
  figure: ServiceFigureKind;
  /** One plain sentence: what the client gets. */
  deliverable: string;
  /** A few words for the comparison table. */
  summary: string;
  example?: { label: string; href: string };
  timeline: string;
  /** Short form for the comparison table. */
  timelineShort: string;
};

export const SERVICE_DETAILS: ServiceDetail[] = [
  {
    name: "Design Engineering",
    figure: "design",
    summary: "Brand identity and interface design",
    deliverable:
      "Brand identity and interface design, built by the same team that writes the code.",
    example: { label: "A2 Studios", href: "/work/a2-studios" },
    timeline: "Two to three weeks.",
    timelineShort: "2 to 3 weeks",
  },
  {
    name: "Full Stack Engineering",
    figure: "stack",
    summary: "Custom websites and web apps",
    deliverable:
      "Fast, custom websites and web apps, designed and built under one roof.",
    example: { label: "PujoGo", href: "/work/pujogo" },
    timeline:
      "About one week for a landing page. Two to four weeks for a full website or web app.",
    timelineShort: "1 to 4 weeks",
  },
  {
    name: "AI Automation",
    figure: "automation",
    summary: "AI workflows that take over repeat work",
    deliverable:
      "AI workflows that sort enquiries, draft replies and move data between the tools you already use. Your team reviews what matters.",
    timeline: "Two to six weeks, depending on how many tools it connects to.",
    timelineShort: "2 to 6 weeks",
  },
];

export const SERVICES_TITLE = "Services — Priyanshu Roy";

/** The page's answer sentence, also its meta description. */
export const SERVICES_SUMMARY =
  "I build AI systems, websites and brand identities for businesses, with design, development and AI automation from one in-house team.";

export const STARTING_PRICE = "Projects start from $1,000.";

/** A real sequence, taken from the home-page FAQ's "How do I start a project?". */
export const PROCESS_STEPS = [
  {
    title: "Discovery",
    description: "Start with a conversation.",
  },
  {
    title: "Proposal",
    description: "Agree on scope, price, and timing.",
  },
  {
    title: "Design & build",
    description: "Watch your project take shape.",
  },
  {
    title: "Launch",
    description: "Launch with everything in place.",
  },
];
