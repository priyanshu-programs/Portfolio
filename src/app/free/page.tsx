import type { CSSProperties } from "react";
import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import PageWrapper from "@/components/transition/PageWrapper";
import TopNav from "@/components/ui/TopNav";
import MagneticLivePill from "@/components/ui/MagneticLivePill";
import SmartLink from "@/components/transition/SmartLink";
import FreeIntro from "@/components/free/FreeIntro";
import { getSiteContent } from "@/lib/sanity/getSiteContent";
import { getFreebies, type Freebie } from "@/lib/sanity/getFreebies";
import { resolveNavAppearance } from "@/lib/nav";
import { ShaderBackground } from "@/components/ui/ShaderBackground";
import { cardShaderFor } from "@/lib/cardShaders";
import { cardCoverFor } from "@/components/work/extras/cards";

/**
 * /free: the unlisted shelf of freebies, linked only from the newsletter
 * welcome email. Kept out of the sitemap, the nav, the footer and every
 * internal link, and marked noindex below. Do not add it to any of those.
 *
 * Not disallowed in robots.txt on purpose: a crawler that can't fetch the page
 * never sees the noindex tag, and a linked URL can still be indexed bare.
 */

const HEADING = "Free stuff";
const INTRO = "Things I built and give away, for newsletter readers.";

/** The /work page's colours, also fed to MagneticLivePill through --cs-*. */
const BG = "#FFFCFA";
const INK = "#1d1d1f";

export const revalidate = 60;

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const content = await getSiteContent();
  const name = content?.settings?.name?.trim() || "Priyanshu Roy";
  const title = `${HEADING} — ${name}`;
  const inherited = await parent;

  return {
    title,
    description: INTRO,
    // Overrides the root layout's canonical of "/".
    alternates: { canonical: "/free" },
    // Replaces (not merges with) the root layout's index/follow.
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
    openGraph: {
      title,
      description: INTRO,
      url: "/free",
      type: "website",
      images: inherited.openGraph?.images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: INTRO,
      images: inherited.twitter?.images ?? inherited.openGraph?.images,
    },
  };
}

/** The single newest freebie by date; ties go to the one listed first. */
function newestId(freebies: Freebie[]): string | undefined {
  let best: Freebie | undefined;
  for (const f of freebies) {
    if (!f.dateAdded) continue;
    if (!best || f.dateAdded > (best.dateAdded ?? "")) best = f;
  }
  return best?._id;
}

/**
 * The card's main link: its GitHub repo, taken from the secondary links.
 * The rest of the secondary links stay as small links.
 */
function splitLinks(freebie: Freebie) {
  const isGitHub = (url: string) => {
    try {
      return new URL(url).hostname.replace(/^www\./, "") === "github.com";
    } catch {
      return false;
    }
  };
  const github = freebie.secondaryLinks.find((l) => isGitHub(l.url));
  const rest = freebie.secondaryLinks.filter((l) => l !== github);
  return { github, rest };
}

function NewTag() {
  return (
    <span className="ml-3 inline-block translate-y-[-0.35em] rounded-full border border-current px-2.5 py-0.5 align-middle text-[13px] font-medium leading-[1.4] tracking-normal">
      New
    </span>
  );
}

/**
 * The case study's /work grid card, unchanged: its colour, its animated shader
 * (src/lib/cardShaders.ts) and, in the inset window, its animated cover
 * (extras/cards.tsx) or else the still image. Same geometry as WorkIndex.
 */
function FreebiePreview({ freebie, href }: { freebie: Freebie; href?: string }) {
  const shader = cardShaderFor(freebie.caseStudySlug);
  const cover = cardCoverFor(freebie.caseStudySlug);
  const frame = (
    <div
      className="relative aspect-[400/360] w-full overflow-hidden rounded-[2px]"
      style={{ backgroundColor: freebie.caseStudyBg ?? "#f1f1f1" }}
    >
      {shader && <ShaderBackground preset={shader} className="absolute inset-0" />}
      <div className="absolute inset-x-[6%] inset-y-[19.44%] overflow-hidden rounded-[2px]">
        {cover ?? (
          freebie.image && (
            <Image
              src={freebie.image}
              alt={freebie.title}
              fill
              sizes="(max-width: 767px) 100vw, 50vw"
              className="object-cover"
            />
          )
        )}
      </div>
    </div>
  );
  if (!href) return frame;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${freebie.title} on GitHub (opens in a new tab)`}
      className="block"
    >
      {frame}
    </a>
  );
}

function FreebieCard({ freebie, isNew }: { freebie: Freebie; isNew: boolean }) {
  const hasPreview = Boolean(
    freebie.image ||
      cardCoverFor(freebie.caseStudySlug) ||
      cardShaderFor(freebie.caseStudySlug)
  );
  const { github, rest } = splitLinks(freebie);
  const hasSmallLinks = Boolean(freebie.caseStudyHref) || rest.length > 0;
  return (
    <li id={freebie.slug} className="fade-in-up scroll-mt-24">
      <article className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center md:gap-10 lg:gap-16">
        {hasPreview && <FreebiePreview freebie={freebie} href={github?.url} />}

        <div className={hasPreview ? "" : "md:col-span-2"}>
          <h2 className="text-[39px] font-medium leading-[1.05] tracking-[-0.02em] sm:text-[calc(45px*var(--fluid-scale))]">
            {freebie.title}
            {isNew && <NewTag />}
          </h2>

          {freebie.oneLiner && (
            <p className="mt-4 max-w-[40ch] text-body text-[#1d1d1f]/70">
              {freebie.oneLiner}
            </p>
          )}

          {freebie.replacedBy && (
            <p className="mt-4 text-[15px] text-[#1d1d1f]/70">
              Replaced by{" "}
              <a href={`#${freebie.replacedBy.slug}`} className="ink-swipe text-[#1d1d1f]">
                {freebie.replacedBy.title}
              </a>
            </p>
          )}

          {github ? (
            <MagneticLivePill href={github.url} className="mt-7">
              View on GitHub
            </MagneticLivePill>
          ) : (
            freebie.caseStudyHref && (
              <MagneticLivePill href={freebie.caseStudyHref} internal className="mt-7">
                Read the case study
              </MagneticLivePill>
            )
          )}

          {hasSmallLinks && (
            <p className="mt-5 text-[14px] text-[#1d1d1f]/70">
              {github && freebie.caseStudyHref && (
                <SmartLink href={freebie.caseStudyHref} className="ink-swipe text-[#1d1d1f]">
                  Case study
                </SmartLink>
              )}
              {rest.map((link, i) => (
                <span key={`${link.label}-${link.url}`}>
                  {(i > 0 || (github && freebie.caseStudyHref)) && <span aria-hidden="true"> · </span>}
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-swipe text-[#1d1d1f]"
                  >
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </span>
              ))}
            </p>
          )}
        </div>
      </article>
    </li>
  );
}

export default async function FreePage() {
  const [content, freebies] = await Promise.all([getSiteContent(), getFreebies()]);
  const name = content?.settings?.name ?? "Priyanshu Roy";
  const { blend: navBlend, color: navColor } = resolveNavAppearance(
    content?.settings,
    false
  );
  const newest = newestId(freebies);

  return (
    <PageWrapper>
      <main
        className="relative flex min-h-screen flex-col"
        style={
          {
            "--cs-bg": BG,
            "--cs-ink": INK,
            backgroundColor: BG,
            color: INK,
          } as CSSProperties
        }
      >
        <FreeIntro>
        <TopNav name={name} variant="simple" className="fade-in-up" blend={navBlend} color={navColor} />

        {/* Same gutter column as /work. */}
        <div
          className="mx-auto flex w-full flex-1 flex-col"
          style={{
            maxWidth: "calc(1680px * var(--fluid-scale))",
            paddingLeft: "clamp(1.5rem, 10vw, 12.5rem)",
            paddingRight: "clamp(1.5rem, 10vw, 12.5rem)",
          }}
        >
          <header className="pt-[clamp(3.5rem,8vw,6rem)]">
            <h1
              className="font-medium tracking-[-0.04em]"
              style={{
                fontSize: "clamp(3.9rem, 6.6vw, calc(7.2rem * var(--fluid-scale)))",
                lineHeight: 1.03,
              }}
            >
              <span className="block overflow-hidden pb-1">
                <span className="headline-line block will-change-transform">{HEADING}</span>
              </span>
            </h1>
            <p className="fade-in-up mt-6 max-w-[40ch] text-body text-[#1d1d1f]/70">{INTRO}</p>
          </header>

          <section
            aria-label={HEADING}
            className="pt-[clamp(3rem,6vw,5rem)]"
          >
            {freebies.length > 0 ? (
              <ul className="flex flex-col gap-[clamp(4rem,8vw,7rem)]">
                {freebies.map((f) => (
                  <FreebieCard key={f._id} freebie={f} isNew={f._id === newest} />
                ))}
              </ul>
            ) : (
              <p className="py-16 text-body text-[#1d1d1f]/70">Nothing here yet.</p>
            )}
          </section>

          {/* Close: the /work/quil pitch, same pill. */}
          <section
            className="fade-in-up pt-[clamp(5rem,10vw,9rem)]"
            style={{ paddingBottom: "clamp(5rem, 10vw, 8rem)" }}
          >
            <p
              className="mb-[clamp(1.5rem,2.5vw,2rem)] max-w-[24ch] font-medium leading-[1.15] tracking-[-0.03em]"
              style={{ fontSize: "clamp(1.75rem, 2.8vw, calc(2.6rem * var(--fluid-scale)))" }}
            >
              Want a custom version for your business?
            </p>
            <MagneticLivePill href="/contact" internal className="mt-0">
              Let&apos;s talk
            </MagneticLivePill>
          </section>
        </div>
        </FreeIntro>
      </main>
    </PageWrapper>
  );
}
