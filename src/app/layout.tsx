import type { Metadata } from "next";
import { Manrope, Permanent_Marker, Caveat, Pinyon_Script } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import FloatingMenu from "@/components/ui/FloatingMenu";
import RouteLoadingOverlay from "@/components/transition/RouteLoadingOverlay";
import SoundProvider from "@/components/audio/SoundProvider";
import SiteFooter from "@/components/sections/SiteFooter";
import { ContentProvider } from "@/components/ContentProvider";
import { getSiteContent } from "@/lib/sanity/getSiteContent";
import { ARM_SCRIPT } from "@/lib/landingIntroArm";
import { SITE_URL, absoluteUrl } from "@/lib/siteUrl";
import JsonLd from "@/components/JsonLd";
import SkipLink from "@/components/ui/SkipLink";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-manrope",
});

/**
 * The marker hand on the "coming soon" sticky note, and nothing else. Loaded
 * here rather than in the component so it goes through next/font like Manrope
 * — self-hosted, preloaded, no layout shift and no runtime request to Google.
 * One weight is all the face ships.
 */
const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marker-face",
  display: "swap",
});

/**
 * The script hand on the "coming soon" note's title. Same self-hosting
 * rationale as the marker face above.
 */
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-caveat-face",
  display: "swap",
});

/**
 * Sanity is the source of truth for every page, and this layout holds the one
 * fetch that feeds all of them via ContentProvider. Without an explicit window
 * here the whole tree is prerendered once at build time on the host, and only
 * a working /api/revalidate webhook can ever unfreeze it — which is precisely
 * how published edits went live locally but never on the deployment.
 *
 * This is the time-based floor, not the primary mechanism: the webhook still
 * gives near-instant updates. It just guarantees staleness is bounded even if
 * the webhook is misconfigured or removed.
 */
export const revalidate = 60;

/**
 * The script face behind `font-script`: hero marquee, About accents and the
 * footer signature. One weight is all it ships. `block` so the name is never
 * shown in a fallback face first.
 */
const script = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-face",
  display: "block",
});

/**
 * Names the service, not just the person.
 *
 * This was "Priyanshu Roy" — 13 characters spending the highest-weight on-page
 * element on the site's most important page on a name nobody searches for yet.
 * The <title> is the one place a new domain can state what it does, so it says
 * so. Kept inside the ~60-char limit Google renders before truncating.
 *
 * Sanity's `siteSettings.seoTitle` still overrides this; it is the fallback for
 * when that field is empty, and the two should say the same thing.
 */
const DEFAULT_TITLE = "Priyanshu Roy — Website Designer & Web Developer";
const DEFAULT_DESCRIPTION =
  "I build modern websites and apps, emphasizing UX, micro-interactions and seamless transitions";

/**
 * Site-wide metadata. The OG/Twitter blocks set here are inherited by every
 * route, so a page only has to override the fields that actually differ —
 * which is why the sub-layouts below stay as thin as they are.
 *
 * `metadataBase` is what makes the relative "/opengraph-image" reference in
 * those blocks resolve to an absolute URL; without it Next warns at build and
 * social scrapers get a relative src they cannot fetch.
 */
export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  const settings = content?.settings;
  // Trimmed because the CMS values are hand-typed: a stray trailing space in
  // `seoTitle` shipped as `og:title: "Priyanshu Roy "` to every scraper. An
  // empty-after-trim field falls through to the default rather than setting a
  // blank title.
  const title = settings?.seoTitle?.trim() || DEFAULT_TITLE;
  const description = settings?.seoDescription?.trim() || DEFAULT_DESCRIPTION;
  const name = settings?.name?.trim() || "Priyanshu Roy";

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: name,
    authors: [{ name }],
    creator: name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: name,
      title,
      description,
      url: "/",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = await getSiteContent();
  const settings = content?.settings;
  const personName = settings?.name ?? "Priyanshu Roy";
  // The hero portrait doubles as the Person entity's image. Sanity supplies a
  // resolved CDN URL; the local file is the same fallback Hero itself uses, and
  // schema.org wants an absolute URL either way.
  const personImage =
    content?.hero?.portrait ?? absoluteUrl("/images/hero-portrait.webp");

  /**
   * Person and WebSite, linked by @id so crawlers read them as one graph
   * rather than two unrelated entities. `sameAs` carries the social profiles
   * already authored in Sanity — the strongest signal available for tying this
   * site to a real identity.
   */
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": absoluteUrl("/#person"),
        name: personName,
        url: absoluteUrl("/"),
        jobTitle: "Brand Designer & Web Developer",
        image: personImage,
        /**
         * States the skill areas as data rather than leaving them implicit in
         * prose. On a domain with no history, the entity's own description of
         * what it does is one of the few authority signals available, and
         * `knowsAbout` is the field Google reads for it.
         */
        knowsAbout: [
          "Web design",
          "Web development",
          "UI/UX design",
          "Brand identity",
        ],
        ...(settings?.email ? { email: settings.email } : {}),
        ...(settings?.socials?.length
          ? { sameAs: settings.socials.map((s) => s.href).filter(Boolean) }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        url: absoluteUrl("/"),
        name: personName,
        ...(settings?.seoDescription
          ? { description: settings.seoDescription }
          : {}),
        publisher: { "@id": absoluteUrl("/#person") },
        inLanguage: "en",
      },
    ],
  };

  // `suppressHydrationWarning` on <html> and <body> below is load-bearing, not
  // boilerplate: the arming script stamps a class on <html> before React
  // hydrates, so the client's className cannot match the server HTML. Removing
  // either attribute means a hydration warning on every armed load of the home
  // page.
  return (
    <html
      lang="en"
      className={`h-full antialiased ${manrope.variable} ${marker.variable} ${caveat.variable} ${script.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-white text-black font-sans font-light"
        suppressHydrationWarning
      >
        {/*
          Pre-paint gate for the home intro. This MUST stay a raw <script>
          tag. Do not "modernize" it back to next/script.

          It was a `<Script strategy="beforeInteractive">` and that is exactly
          why the page flashed. Next does not emit that as an executable
          inline script — it compiles it into a deferred queue entry:

            <script>(self.__next_s=self.__next_s||[]).push([0,{"children":"..."}])</script>

          That is a push onto an array with the code as a *string*. It runs
          only once the Next runtime bundle boots and drains __next_s, i.e.
          around hydration — precisely the moment this gate exists to
          pre-empt. So `intro-armed` landed after the browser had already
          painted the finished white homepage.

          `beforeInteractive` guarantees ordering relative to Next's own
          modules ("downloaded before any Next.js module", "does not block
          page hydration"). It is not a pre-paint guarantee. A plain <script>
          rendered by a Server Component goes into the HTML verbatim and the
          parser executes it synchronously, blocking until it returns.

          Why first-child-of-<body> and not a hand-written <head>: Next owns
          <head> through the Metadata API (this layout uses generateMetadata)
          and the layout docs warn against adding one. This position is just
          as early — the render-blocking stylesheet in <head> is already
          applied by the time the parser reaches here, and .landing-intro-stage
          is not parsed until further down the body.

          No nonce: next.config.ts sends no `script-src`. If a real CSP is
          ever added there, this script needs the nonce or the intro gate
          silently stops working and the flash comes back.
        */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script dangerouslySetInnerHTML={{ __html: ARM_SCRIPT }} />
        {/* Must stay *after* the arming script above, which is required to be
            the first child of <body>. type="application/ld+json" is inert —
            the parser does not execute it — so it costs nothing pre-paint. */}
        <JsonLd data={structuredData} />
        <SkipLink />
        <ContentProvider value={content}>
          <SmoothScroll>
            {children}
            <SiteFooter />
          </SmoothScroll>
          {/*
            Keep DOM overlays outside the route subtree. Browser extensions
            may inspect or rewrite page content while React is unmounting a
            route; a stable host prevents those mutations from racing with
            deletion of route-owned nodes.
          */}
          <div id="app-overlay-root" aria-hidden="true" />
          <FloatingMenu />
          <RouteLoadingOverlay />
          {/* Renders nothing; owns the interface-sound engine's lifecycle. */}
          <SoundProvider />
        </ContentProvider>
      </body>
    </html>
  );
}
