import type { Metadata, ResolvingMetadata } from "next";
import JsonLd from "@/components/JsonLd";
import { graph, PERSON_ID, webPageNode } from "@/lib/schema";
import { absoluteUrl } from "@/lib/siteUrl";
import { SERVICE_DETAILS, SERVICES_SUMMARY, SERVICES_TITLE } from "@/lib/services";

/**
 * Same pattern as the about, work and contact layouts: the page is a client
 * component, so this thin server layout supplies its metadata and JSON-LD.
 */
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const inherited = await parent;

  // Nested metadata replaces the parent's, so the resolved OG image is restated.
  return {
    title: SERVICES_TITLE,
    description: SERVICES_SUMMARY,
    alternates: { canonical: "/services" },
    openGraph: {
      title: SERVICES_TITLE,
      description: SERVICES_SUMMARY,
      url: "/services",
      type: "website",
      images: inherited.openGraph?.images,
    },
    twitter: {
      card: "summary_large_image",
      title: SERVICES_TITLE,
      description: SERVICES_SUMMARY,
      images: inherited.twitter?.images ?? inherited.openGraph?.images,
    },
  };
}

/**
 * One Service node per offering, each provided by the sitewide Person, so the
 * entity graph says what Priyanshu Roy offers, not only who he is. No price or
 * area fields: neither is fixed enough to state as structured data.
 */
export default function ServicesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const services = SERVICE_DETAILS.map((s, i) => ({
    "@type": "Service",
    "@id": absoluteUrl(`/services#service-${i + 1}`),
    name: s.name,
    description: s.deliverable,
    provider: { "@id": PERSON_ID },
    url: absoluteUrl("/services"),
  }));

  return (
    <>
      <JsonLd
        data={graph([
          {
            ...webPageNode({
              path: "/services",
              name: SERVICES_TITLE,
              description: SERVICES_SUMMARY,
            }),
            mainEntity: services.map((s) => ({ "@id": s["@id"] })),
          },
          ...services,
        ])}
      />
      {children}
    </>
  );
}
