"use client";

import Hero from "@/components/sections/Hero";
import AboutWork from "@/components/sections/AboutWork";
import Services from "@/components/sections/Services";
import Testimonials from "@/components/sections/Testimonials";
import Faq from "@/components/sections/Faq";
import CtaCollage from "@/components/sections/CtaCollage";
import WorkCta from "@/components/work/WorkCta";
import PageWrapper from "@/components/transition/PageWrapper";
import LandingIntro from "@/components/transition/LandingIntro";
import { useIsDesktop } from "@/lib/useMediaQuery";

export default function Home() {
  /* The CTA collage is a desktop set piece: it pins the viewport for +=200% of
     scroll to play a timeline choreographed against a 1058x526 frame, and it
     pulls in nine images to do it. Below `lg` it is gated out by not mounting
     rather than by `hidden lg:block`, because CSS would hide the markup while
     leaving both costs in place - the effect would still register a pinned
     ScrollTrigger against a zero-height element, and the images would still be
     requested. AboutWork's "one tree, toggled by Tailwind" note is about
     layout; this is a mount/unmount, which that note leaves open. */
  const isDesktop = useIsDesktop();

  return (
    <>
      <LandingIntro />
      <PageWrapper>
        <main className="page block">
          <Hero />
          <AboutWork />
          <div id="services">
            <Services />
          </div>
          <Testimonials />
          <Faq />
          {/* Below `lg` the /work sign-off stands in for the collage. The
              wrapper keeps it off desktop screens during the hydration pass,
              which renders `isDesktop` as false. */}
          {isDesktop ? (
            <CtaCollage />
          ) : (
            <div className="lg:hidden">
              <WorkCta />
            </div>
          )}
        </main>
      </PageWrapper>
    </>
  );
}
