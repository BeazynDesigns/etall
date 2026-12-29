import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/PageTransition";
import { Reveal } from "@/components/motion/Reveal";
import { NextStep } from "@/components/page/NextStep";
import { PageHeader } from "@/components/page/PageHeader";
import { ProcessSteps } from "@/components/page/ProcessSteps";
import NextImage from "next/image";
import logoWall from "@/assets/work/shared/logo-wall.webp";
import { TeamGrid } from "@/components/studio/TeamGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { getRoles, getStudio, getTeam } from "@/lib/content";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";
import { START_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "About our Lagos brand and technology studio",
  description:
    "Meet Beazyn, a brand and technology studio in Lekki, Lagos: the team, how we work and what we believe, from strategy and design to software and print.",
  alternates: { canonical: "/studio" },
};

/** The owner's own four steps (earlier beazyn.com brief), lightly edited. */
const PROCESS = [
  {
    title: "Let's discuss",
    body: "Tell us about your business and what you want to achieve. We ask the right questions.",
  },
  {
    title: "Let's agree",
    body: "You get a clear scope, timeline and quotation before any work starts.",
  },
  {
    title: "Let's execute",
    body: "Our designers, developers and producers deliver, with regular updates along the way.",
  },
  {
    title: "Let's monitor",
    body: "We measure, support and refine, so the work keeps growing your brand.",
  },
];

export default async function StudioPage() {
  const [studio, team, roles] = await Promise.all([getStudio(), getTeam(), getRoles()]);
  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Studio", path: "/studio" },
        ])}
      />
      <PageHeader
        label="Studio · Lagos"
        title={
          <>
            We make magic out of <em className="accent">your brand.</em>
          </>
        }
      />

      {studio.intro.length > 0 && (
        <section aria-label="Our story" className="grid-site items-start gap-y-10 pb-section">
          <div className="col-span-full flex flex-col gap-5 text-lead lg:col-span-6">
            {studio.intro.slice(0, 2).map((p, i) => (
              <p key={i} className={i ? "text-muted" : undefined}>
                {p}
              </p>
            ))}
          </div>
          <figure className="col-span-full lg:col-span-5 lg:col-start-8">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card studio-light">
              <span className="absolute inset-[6%]">
                <NextImage
                  src={logoWall}
                  alt="A wall of logos designed by Beazyn for clients across Lagos"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-contain studio-shadow"
                />
              </span>
            </div>
            <figcaption className="mt-3 text-small text-muted">
              Some of the identities we&apos;ve designed.
            </figcaption>
          </figure>
        </section>
      )}

      {studio.values.length > 0 && (
        <section aria-labelledby="values" className="py-section">
          <h2 id="values" className="container-site text-h2">
            What we believe
          </h2>
          <ul className="grid-site mt-12 gap-y-3 md:gap-y-12">
            {studio.values.map((v, i) => (
              <li key={v.title} className="col-span-full md:col-span-3 lg:col-span-3">
                <Reveal
                  delay={i * 90}
                  className="flex h-full flex-col gap-3 rounded-surface bg-surface p-5 md:border-t md:border-rule md:bg-transparent md:p-0 md:pt-6"
                >
                  <h3 className="text-h3">{v.title}</h3>
                  <p className="text-body text-muted">{v.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(studio.vision || studio.mission) && (
        <section aria-label="Vision and mission" className="container-site py-section">
          <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
            {[
              ["Our vision", studio.vision],
              ["Our mission", studio.mission],
            ].map(([k, v]) =>
              v ? (
                <Reveal key={k} className="theme-ink flex h-full flex-col gap-4 rounded-card p-7 md:p-10">
                  <h2 className="label-mono text-muted">{k}</h2>
                  <p className="text-h3">{v}</p>
                </Reveal>
              ) : null,
            )}
          </div>
        </section>
      )}

      {team.length > 0 && (
        <section aria-labelledby="team" className="py-section">
          <SectionHeader
            id="team"
            label="The team"
            title={
              <>
                The people behind <em className="accent">the work.</em>
              </>
            }
          />
          <div className="mt-12 md:mt-16">
            <TeamGrid team={team} />
          </div>
        </section>
      )}

      <ProcessSteps steps={PROCESS} title="How we work" />

      {studio.recognition.length > 0 && (
        <section aria-labelledby="recognition" className="container-site py-section">
          <h2 id="recognition" className="text-h2">
            Recognition
          </h2>
          <ul className="mt-10 border-t border-rule">
            {studio.recognition.map((r) => (
              <li
                key={r.title + r.year}
                className="flex flex-wrap justify-between gap-4 border-b border-rule py-5"
              >
                <span className="text-lead">
                  {r.url ? (
                    <a href={r.url} className="hover:text-accent" target="_blank" rel="noopener noreferrer">
                      {r.title}
                    </a>
                  ) : (
                    r.title
                  )}
                </span>
                <span className="text-muted">{[r.source, r.year].filter(Boolean).join(" · ")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="careers" className="container-site py-section">
        <div className="flex flex-col gap-6 rounded-card bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-12">
          <div className="flex flex-col gap-2">
            <h2 id="careers" className="text-h2">
              Work with us
            </h2>
            <p className="text-lead text-muted">
              {roles.length
                ? `${roles.length} open ${roles.length === 1 ? "role" : "roles"} right now.`
                : "We hire for craft and curiosity. Send us your work anytime."}
            </p>
          </div>
          <Button href="/studio/careers" variant="ghost" size="lg">
            Careers
          </Button>
        </div>
      </section>

      <NextStep
        title="Like how we work? Let's talk about your project."
        href={START_HREF}
        cta="Start a project"
        secondary={{ href: "/work", label: "See the work" }}
      />
    </PageTransition>
  );
}
