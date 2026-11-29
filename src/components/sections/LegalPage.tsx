import PageWrapper from "@/components/transition/PageWrapper";
import TopNav from "@/components/ui/TopNav";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

/**
 * Shared shell for /privacy and /terms: nav, title, date and plain sections.
 * A server component on purpose — these pages are static text with no motion.
 */
export default function LegalPage({
  name,
  email,
  title,
  updated,
  intro,
  sections,
}: {
  name: string;
  email: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <PageWrapper>
      <main className="relative block min-h-screen bg-cream text-ink">
        <div className="text-nav-ink">
          <TopNav name={name} variant="simple" blend={false} />
        </div>

        <article className="mx-auto max-w-[72ch] px-6 py-[clamp(4rem,10vh,7rem)] text-[17px] leading-[1.65]">
          <h1 className="text-[clamp(2.75rem,7vw,4.5rem)] font-medium leading-[1.1] tracking-[-0.03em]">
            {title}
          </h1>
          <p className="mt-4 text-[14px] text-subtle">Last updated {updated}</p>
          <p className="mt-10">{intro}</p>

          {sections.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="text-[22px] font-medium tracking-[-0.01em]">
                {section.heading}
              </h2>
              {section.paragraphs?.map((text) => (
                <p key={text} className="mt-4">
                  {text}
                </p>
              ))}
              {section.items ? (
                <ul className="mt-4 list-disc space-y-2 pl-5">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <p className="mt-12 border-t border-divider pt-8">
            Contact:{" "}
            <a href={`mailto:${email}`} className="underline underline-offset-4">
              {email}
            </a>
          </p>
        </article>
      </main>
    </PageWrapper>
  );
}
