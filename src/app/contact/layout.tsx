import type { Metadata, ResolvingMetadata } from "next";
import { getSiteContent } from "@/lib/sanity/getSiteContent";
import JsonLd from "@/components/JsonLd";
import { graph, webPageNode } from "@/lib/schema";

const DEFAULT_TITLE = "Contact — Priyanshu Roy";
const DEFAULT_DESCRIPTION =
  "Talk with Priyanshu Roy about AI integration, business automation, website design and development, branding, or SEO, AEO, and GEO.";

/**
 * The page itself is a client component (it owns the form state and a GSAP
 * entrance), so it can't export metadata. This thin server layout supplies it.
 */
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const content = await getSiteContent();
  const contact = content?.contact;
  const name = content?.settings?.name?.trim();

  // contact.seoTitle/seoDescription are authored in the Studio and were already
  // being fetched here, but the previous version discarded both — hardcoding
  // the description and deriving the title from settings.name. Editors could
  // fill those fields and watch nothing change. /about honours its equivalents;
  // this now matches.
  const title = contact?.seoTitle?.trim() || (name ? `Contact — ${name}` : DEFAULT_TITLE);
  const description = contact?.seoDescription?.trim() || DEFAULT_DESCRIPTION;
  const inherited = await parent;

  return {
    title,
    description,
    alternates: { canonical: "/contact" },
    // See the note in about/layout.tsx: nested metadata replaces the parent's
    // rather than merging, so the image has to be restated to survive.
    openGraph: {
      title,
      description,
      url: "/contact",
      type: "website",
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

/** Same rationale as about/layout.tsx; this layout wraps only /contact. */
export default async function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getSiteContent();
  const contact = content?.contact;
  const name = content?.settings?.name?.trim();

  return (
    <>
      <JsonLd
        data={graph([
          webPageNode({
            path: "/contact",
            name:
              contact?.seoTitle?.trim() ||
              (name ? `Contact — ${name}` : DEFAULT_TITLE),
            description: contact?.seoDescription?.trim() || DEFAULT_DESCRIPTION,
            type: "ContactPage",
          }),
        ])}
      />
      {children}
    </>
  );
}
