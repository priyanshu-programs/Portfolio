import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/sanity/getSiteContent";
import { SEO_DESCRIPTION } from "@/lib/seo";

export const revalidate = 60;

/**
 * Web app manifest. Modest on purpose — this is a portfolio, not an installable
 * app, so `display: "browser"` keeps it opening as a normal tab rather than
 * claiming standalone-app behaviour it doesn't implement.
 *
 * The icon entry points at the file-based icon.png metadata asset.
 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const content = await getSiteContent();
  const name = content?.settings?.name?.trim() || "Priyanshu Roy";
  const description =
    content?.settings?.seoDescription?.trim() || SEO_DESCRIPTION;

  return {
    name,
    short_name: name.split(" ")[0],
    description,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      {
        src: "/icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
