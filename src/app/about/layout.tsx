import type { Metadata, ResolvingMetadata } from "next";
import { getSiteContent } from "@/lib/sanity/getSiteContent";
import JsonLd from "@/components/JsonLd";
import { graph, PERSON_ID, webPageNode } from "@/lib/schema";

const DEFAULT_TITLE = "About — Priyanshu Roy";
const DEFAULT_DESCRIPTION =
  "Meet Priyanshu Roy, a full stack developer and AI operator building business automations, custom software, websites, and brand identities.";

/**
 * The page itself is a client component (it owns a GSAP timeline), so it can't
 * export metadata. This thin server layout supplies it instead.
 */
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const content = await getSiteContent();
  const about = content?.about;
  const title = about?.seoTitle?.trim() || DEFAULT_TITLE;
  const description = about?.seoDescription?.trim() || DEFAULT_DESCRIPTION;
  const inherited = await parent;

  // Nested metadata replaces its parent. Reuse the resolved file-based image;
  // guessing `/opengraph-image` drops its extension and produces a 404.
  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      title,
      description,
      url: "/about",
      type: "profile",
      images: inherited.openGraph?.images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: inherited.twitter?.images ?? inherited.openGraph?.images,
    },
  };
}

/**
 * ProfilePage rather than plain WebPage: this route is about a person, which is
 * exactly what the type is for, and `openGraph.type` above already says
 * `profile`. The mainEntity edge identifies the person the profile describes.
 *
 * Safe to emit from this layout because it wraps only /about. The work layout
 * deliberately does not do the same — it also wraps /work/[slug], so a node
 * here would claim every case study was the /work index.
 */
export default async function AboutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getSiteContent();
  const about = content?.about;

  return (
    <>
      <JsonLd
        data={graph([
          {
            ...webPageNode({
              path: "/about",
              name: about?.seoTitle?.trim() || DEFAULT_TITLE,
              description: about?.seoDescription?.trim() || DEFAULT_DESCRIPTION,
              type: "ProfilePage",
            }),
            mainEntity: { "@id": PERSON_ID },
          },
        ])}
      />
      {children}
    </>
  );
}
