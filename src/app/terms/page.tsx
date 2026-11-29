import type { Metadata, ResolvingMetadata } from "next";
import LegalPage, { type LegalSection } from "@/components/sections/LegalPage";
import { getSiteContent } from "@/lib/sanity/getSiteContent";

const TITLE = "Terms of Use — Priyanshu Roy";
const DESCRIPTION =
  "The terms of use for priyanshuroy.com: how you may use the site and its content, how enquiries and project work are handled, and the limits of liability.";

export const revalidate = 60;

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const inherited = await parent;
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/terms" },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: "/terms",
      images: inherited.openGraph?.images,
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: inherited.twitter?.images ?? inherited.openGraph?.images,
    },
  };
}

const SECTIONS: LegalSection[] = [
  {
    heading: "Using this site",
    paragraphs: [
      "You may browse the site and contact me through it. Do not try to break, overload or gain unauthorised access to it, or use the contact form to send spam or unlawful material.",
    ],
  },
  {
    heading: "Ownership",
    paragraphs: [
      "The design, code, writing and images on this site belong to me or to their respective owners. Client names, logos and project material remain the property of those clients and are shown to illustrate my work. Do not copy or reuse any of it without written permission.",
    ],
  },
  {
    heading: "Enquiries and projects",
    paragraphs: [
      "Sending an enquiry or booking a call does not create a contract. Paid work starts only once we agree written terms covering scope, fees, timing and ownership. Those terms take priority over this page.",
    ],
  },
  {
    heading: "No warranty",
    paragraphs: [
      "The site is provided as it is. I try to keep it accurate and available but do not guarantee either.",
    ],
  },
  {
    heading: "Liability",
    paragraphs: [
      "To the extent the law allows, I am not liable for indirect or consequential loss arising from your use of this site. Nothing here limits liability that cannot be limited by law.",
    ],
  },
  {
    heading: "Links to other sites",
    paragraphs: [
      "I am not responsible for the content or practices of other websites linked from here.",
    ],
  },
  {
    heading: "Governing law",
    paragraphs: [
      "Indian law applies to these terms, and the courts in India have jurisdiction.",
    ],
  },
  {
    heading: "Changes",
    paragraphs: [
      "These terms may change. The current version and its date are always on this page.",
    ],
  },
];

export default async function TermsPage() {
  const settings = (await getSiteContent())?.settings;
  const name = settings?.name ?? "Priyanshu Roy";

  return (
    <LegalPage
      name={name}
      email={settings?.email ?? "priyanshuroy.official19@gmail.com"}
      title="Terms of Use"
      updated="29 November 2026"
      intro={`These terms apply to your use of this website, run by ${name}. By using it you accept them.`}
      sections={SECTIONS}
    />
  );
}
