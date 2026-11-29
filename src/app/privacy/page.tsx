import type { Metadata, ResolvingMetadata } from "next";
import LegalPage, { type LegalSection } from "@/components/sections/LegalPage";
import { getSiteContent } from "@/lib/sanity/getSiteContent";

const TITLE = "Privacy Policy — Priyanshu Roy";
const DESCRIPTION =
  "How priyanshuroy.com handles your data: what the contact form collects and why, which services process it, how long it is kept, and how to have it corrected or deleted.";

export const revalidate = 60;

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const inherited = await parent;
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/privacy" },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: "/privacy",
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

/*
 * Every statement here describes what the code does. Change this page when the
 * contact form, hosting or embeds change, or if analytics is ever added (which
 * would also mean revisiting cookie consent).
 */
const SECTIONS: LegalSection[] = [
  {
    heading: "What is collected and why",
    paragraphs: ["When you send the contact form, I receive:"],
    items: [
      "Your name and email address, to reply to you.",
      "Your social handles or links, if you add them, to understand your work.",
      "The service you want, your budget, what you need solved, what success looks like and your message, to assess and quote the project.",
      "Your IP address, used for up to about 10 minutes to stop repeated submissions. My hosting provider also records it in server logs.",
    ],
  },
  {
    heading: "How it is used",
    paragraphs: [
      "I use these details to answer your enquiry and, if we go ahead, to plan and deliver the work. I rely on your consent, given when you send the form. I do not sell your data or use it for advertising.",
    ],
  },
  {
    heading: "Who handles it",
    paragraphs: [
      "These services process data so the site can work. They may do so outside India.",
    ],
    items: [
      "Vercel hosts the website.",
      "Resend delivers the contact form to my inbox.",
      "My email provider stores the messages.",
      "Sanity manages the site content and delivers some images and videos.",
      "Google provides the call booking calendar shown after you send the form. What you enter there goes to Google under its own privacy policy.",
    ],
  },
  {
    heading: "Cookies",
    paragraphs: [
      "This site does not use analytics, advertising trackers or its own cookies. The Google booking calendar may set Google's cookies when it loads after you send the form.",
    ],
  },
  {
    heading: "How long it is kept",
    paragraphs: [
      "I keep enquiries for 12 months after our last contact, then delete them. If you become a client, or the law requires it, some records are kept longer.",
    ],
  },
  {
    heading: "Your rights",
    paragraphs: [
      "Email me, from the address you used if you can, to do any of the following:",
    ],
    items: [
      "Get a summary of the data I hold about you and who it was shared with.",
      "Correct, complete or update it.",
      "Have it erased.",
      "Withdraw your consent.",
      "Name someone to exercise these rights if you die or become incapacitated.",
    ],
  },
  {
    heading: "Complaints",
    paragraphs: [
      "Send complaints to the email below. I will respond within 90 days. If you are not satisfied with the response, you can complain to the Data Protection Board of India as provided under the Digital Personal Data Protection Act, 2023.",
    ],
  },
  {
    heading: "Security",
    paragraphs: [
      "The site is served over an encrypted connection and access to enquiries is limited to me. No system is completely secure. If a breach affects your data, I will tell you as the law requires.",
    ],
  },
  {
    heading: "Children",
    paragraphs: [
      "My services are for adults. If you are under 18, please do not send the form; ask a parent or guardian to contact me.",
    ],
  },
  {
    heading: "Changes",
    paragraphs: [
      "If this policy changes, the new version appears on this page with a new date.",
    ],
  },
];

export default async function PrivacyPage() {
  const settings = (await getSiteContent())?.settings;
  const name = settings?.name ?? "Priyanshu Roy";

  return (
    <LegalPage
      name={name}
      email={settings?.email ?? "priyanshuroy.official19@gmail.com"}
      title="Privacy Policy"
      updated="29 November 2026"
      intro={`This website belongs to ${name}, an independent designer and developer based in India. I decide how the personal data described below is used.`}
      sections={SECTIONS}
    />
  );
}
