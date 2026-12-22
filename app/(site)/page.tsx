import type { Metadata } from "next";
import { Suspense } from "react";
import { Intro } from "@/components/motion/Intro";
import { BusinessByDesign } from "@/components/story/BusinessByDesign";
import { PageTransition } from "@/components/motion/PageTransition";
import { FaqList } from "@/components/page/FaqList";
import { AppsSection } from "@/components/sections/AppsSection";
import { AskTeaser } from "@/components/sections/AskTeaser";
import { ClientStrip } from "@/components/sections/ClientStrip";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Journey } from "@/components/sections/Journey";
import { Proof } from "@/components/sections/Proof";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { LocalShowreel } from "@/components/sections/LocalShowreel";
import { Showreel } from "@/components/sections/Showreel";
import { WhatWeMake } from "@/components/sections/WhatWeMake";
import {
  getClientLogos,
  getFeaturedWork,
  getGeneralFaqs,
  getServices,
  getShowreel,
  getStats,
  getTestimonials,
} from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * Home. A short, Apple-style story: who we are (the hand-drawn "Business + Design" story), who trusts us, the work, what we
 * make, how we make it (dark chapter), how working with us goes, then answers and a way in.
 * Every section hides itself when it has no real content.
 */
export default async function HomePage() {
  const [reel, work, services, clients, stats, testimonials, faqs] = await Promise.all([
    getShowreel(),
    getFeaturedWork(),
    getServices(),
    getClientLogos(),
    getStats(),
    getTestimonials(),
    getGeneralFaqs(),
  ]);

  return (
    <PageTransition>
      <Intro />
      {/* The story: Beazyn = business + design, drawn by hand (scroll-scrubbed 3D). */}
      <BusinessByDesign />
      <ClientStrip clients={clients} />
      {/* A reel set in the CMS (Mux) wins; otherwise the Remotion-rendered one in /public/media. */}
      {reel ? <Showreel playbackId={reel} /> : <LocalShowreel />}
      {/* Separate Suspense boundaries let React hydrate below-the-fold sections in small,
          interruptible pieces instead of one long task (mobile Total Blocking Time). */}
      <div className="cv-auto">
        <Suspense>
          <SelectedWork work={work} />
        </Suspense>
      </div>
      {/* No content-visibility here: the tiles are ~3000px tall on phones, far beyond the
          1000px placeholder, and the dark chapter below would paint over them until rendered. */}
      <WhatWeMake services={services} />
      <AppsSection />
      <Suspense>
        <Journey />
      </Suspense>
      <div className="cv-auto">
        <HowItWorks />
      </div>
      <div className="cv-auto">
        <Suspense>
          <Proof clients={[]} stats={stats} testimonials={testimonials} />
        </Suspense>
      </div>
      <div className="cv-auto">
        <FaqList faqs={faqs} title="Good to know" id="home-faqs" />
      </div>
      <div className="cv-auto">
        <AskTeaser />
      </div>
    </PageTransition>
  );
}
