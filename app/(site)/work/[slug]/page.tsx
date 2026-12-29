import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { MediaFill, Picture } from "@/components/media/Media";
import { PageTransition } from "@/components/motion/PageTransition";
import { Reveal } from "@/components/motion/Reveal";
import { StatCounter } from "@/components/sections/StatCounter";
import { Button } from "@/components/ui/Button";
import { CaseStudyBlocks } from "@/components/work/CaseStudyBlocks";
import { ChapterNav, ReadingProgress, ShareButton, TrackOnView } from "@/components/work/CaseStudyChrome";
import { getCaseStudy, getCaseStudySlugs } from "@/lib/content";
import { DISCIPLINE_LABEL, INDUSTRY_LABEL } from "@/lib/content/labels";
import { beazifyLink, getSettings } from "@/lib/content/settings";
import { breadcrumbs, JsonLd, SITE_URL } from "@/lib/seo/JsonLd";
import { caseTitle, metaDescription } from "@/lib/seo/meta";
import { START_HREF } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  // Cache Components needs at least one param; "_" renders the 404.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCaseStudy(slug);
  if (!c) return {};
  // Most bundled case studies have no snapshot or tldr: fall back to the first real paragraph.
  const firstText = c.solution.find((b) => b._type === "textBlock")?.body[0];
  return {
    title: c.seo?.title ?? caseTitle(c.client, c.title, c.disciplines),
    description: metaDescription(
      c.seo?.description ?? c.snapshot?.result ?? c.tldr ?? c.challenge[0] ?? firstText,
      `${c.title}: a Beazyn case study for ${c.client.replace(/\s*\([^)]*\)/g, "")}, from our Lagos studio.`,
    ),
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: "article" },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [c, settings] = await Promise.all([getCaseStudy(slug), getSettings()]);
  if (!c) notFound();

  const chapters = [
    { id: "overview", label: "Overview" },
    c.challenge.length ? { id: "challenge", label: "Challenge" } : null,
    c.process.length ? { id: "process", label: "Process" } : null,
    c.solution.length ? { id: "solution", label: "Solution" } : null,
    c.beazify ? { id: "beazify", label: "Made with Beazify" } : null,
    c.results.length ? { id: "results", label: "Results" } : null,
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <PageTransition>
      <ReadingProgress />
      <ChapterNav chapters={chapters} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: c.title,
            url: `${SITE_URL}/work/${slug}`,
            dateCreated: c.year ? String(c.year) : undefined,
            creator: { "@id": `${SITE_URL}/#org` },
            about: c.client,
            abstract: c.tldr ?? c.snapshot?.result,
            image: c.media.image.src ? `${SITE_URL}${c.media.image.src.src}` : undefined,
            keywords: c.disciplines.map((d) => DISCIPLINE_LABEL[d] ?? d).join(", "),
            ...(c.clientWebsite ? { sameAs: c.clientWebsite } : {}),
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Work", path: "/work" },
            { name: c.client, path: `/work/${slug}` },
          ]),
        ]}
      />

      {/* Hero */}
      <header id="overview" className="pt-[calc(var(--safe-top)+6rem)] md:pt-36">
        <div className="grid-site gap-y-6">
          <nav aria-label="Breadcrumb" className="col-span-full label-mono text-muted">
            <Link href="/work" transitionTypes={["nav-back"]} className="hover:text-fg">
              Work
            </Link>{" "}
            <span aria-hidden="true">/</span> {c.client}
          </nav>
          <h1 className="col-span-full text-h1 lg:col-span-10">{c.title}</h1>
          <dl className="col-span-full flex flex-wrap gap-x-10 gap-y-4 text-small">
            <div>
              <dt className="label-mono text-muted">Client</dt>
              <dd>
                {c.clientWebsite ? (
                  <a
                    href={c.clientWebsite}
                    className="underline underline-offset-4"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.client}
                  </a>
                ) : (
                  c.client
                )}
              </dd>
            </div>
            {c.year && (
              <div>
                <dt className="label-mono text-muted">Year</dt>
                <dd>{c.year}</dd>
              </div>
            )}
            {c.industry && (
              <div>
                <dt className="label-mono text-muted">Industry</dt>
                <dd>{INDUSTRY_LABEL[c.industry] ?? c.industry}</dd>
              </div>
            )}
            <div>
              <dt className="label-mono text-muted">Disciplines</dt>
              <dd>{c.disciplines.map((d) => DISCIPLINE_LABEL[d] ?? d).join(", ")}</dd>
            </div>
          </dl>
          <div className="col-span-full flex flex-wrap gap-3">
            <ShareButton title={c.title} />
            {c.tldr && (
              <details className="group">
                <summary className="inline-flex h-11 pressable cursor-pointer list-none items-center gap-2 rounded-pill border border-rule px-4 text-small hover:border-fg">
                  TL;DR{" "}
                  <span aria-hidden="true" className="transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl rounded-card bg-surface p-5 text-body">{c.tldr}</p>
              </details>
            )}
          </div>
        </div>
        <div className="mt-10 md:mt-16 md:px-0">
          <ViewTransition name={`work-${c.slug}`} share="morph" default="none">
            <div className="relative aspect-[4/5] overflow-hidden bg-surface md:aspect-[21/9]">
              <MediaFill media={c.media} sizes="100vw" priority />
            </div>
          </ViewTransition>
        </div>
      </header>

      {/* Snapshot */}
      {c.snapshot && (
        <section aria-label="Snapshot" className="grid-site gap-y-8 py-16 md:py-24">
          {(
            [
              ["Challenge", c.snapshot.challenge],
              ["What we did", c.snapshot.whatWeDid],
              ["Result", c.snapshot.result],
            ] as const
          ).map(([k, v]) => (
            <div
              key={k}
              className="col-span-full flex flex-col gap-3 border-t border-rule pt-5 md:col-span-2 lg:col-span-4"
            >
              <h2 className="label-mono text-muted">{k}</h2>
              <p className="text-lead">{v}</p>
            </div>
          ))}
        </section>
      )}

      {c.challenge.length > 0 && (
        <section id="challenge" aria-labelledby="challenge-h" className="grid-site gap-y-6 py-section">
          <h2 id="challenge-h" className="col-span-full text-h2 lg:col-span-4">
            The challenge
          </h2>
          <div className="col-span-full flex flex-col gap-5 text-lead text-muted lg:col-span-7 lg:col-start-6">
            {c.challenge.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      )}

      {c.process.length > 0 && (
        <section id="process" aria-labelledby="process-h" className="py-section">
          <div className="container-site flex items-end justify-between">
            <h2 id="process-h" className="text-h2">
              Process
            </h2>
            <p className="hidden label-mono text-muted md:block">Scroll sideways</p>
          </div>
          <ul
            className="container-site mt-10 scrollbar-none flex snap-x snap-mandatory gap-(--gutter) overflow-x-auto pb-4"
            tabIndex={0}
            aria-label="Process images"
          >
            {c.process.map((p, i) => (
              <li key={i} className="w-[80%] shrink-0 snap-start md:w-[40%]">
                <figure className="flex flex-col gap-3">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-surface bg-surface">
                    <Picture image={p} sizes="(min-width: 768px) 40vw, 80vw" />
                  </div>
                  {p.alt && <figcaption className="text-small text-muted">{p.alt}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.solution.length > 0 && (
        <section id="solution" aria-labelledby="solution-h" className="container-site py-section">
          <h2 id="solution-h" className="mb-12 text-h2 md:mb-20">
            The solution
          </h2>
          <CaseStudyBlocks blocks={c.solution} />
        </section>
      )}

      {c.beazify && (
        <section id="beazify" aria-labelledby="beazify-h" className="container-site py-section">
          <div className="rounded-card bg-beazify-mist p-6 text-beazify-ink md:p-12">
            <p className="flex items-center gap-2 label-mono">
              Made with Beazify <BeazifyDots />
            </p>
            <h2 id="beazify-h" className="mt-4 max-w-3xl text-h2">
              {c.beazify.summary ?? "Printed and produced by Beazify."}
            </h2>
            {c.beazify.gallery.length > 0 && (
              <ul className="mt-10 grid gap-4 md:grid-cols-2">
                {c.beazify.gallery.map((g, i) => (
                  <li key={i} className="relative aspect-[4/3] overflow-hidden rounded-[16px]">
                    <Picture image={g} sizes="(min-width: 768px) 45vw, 100vw" />
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {c.beazify.products.map((p) => (
                <a
                  key={p.slug}
                  href={beazifyLink(
                    settings.beazify.url,
                    `/products/${p.slug}`,
                    settings.beazify.referralCode,
                    `case-${slug}`,
                  )}
                  className="rounded-pill border border-beazify-ink/20 px-4 py-2 text-small hover:border-beazify-ink"
                >
                  {p.name} <span aria-hidden="true">↗</span>
                </a>
              ))}
              <a
                href={beazifyLink(settings.beazify.url, "/", settings.beazify.referralCode, `case-${slug}`)}
                className="ml-auto inline-flex h-11 items-center rounded-pill bg-beazify-ink px-5 text-small text-white"
              >
                Order on Beazify ↗
              </a>
            </div>
          </div>
        </section>
      )}

      {(c.results.length > 0 || c.testimonial) && (
        <section
          id="results"
          aria-label={c.results.length ? undefined : "What the client says"}
          aria-labelledby={c.results.length ? "results-h" : undefined}
          className="py-section"
        >
          <TrackOnView event="case_study_complete" props={{ slug }}>
            {c.results.length > 0 && (
              <>
                <h2 id="results-h" className="container-site text-h2">
                  Results
                </h2>
                <dl className="grid-site mt-12 gap-y-10">
                  {c.results.map((r) => (
                    <div
                      key={r.label}
                      className="col-span-2 flex flex-col gap-2 border-t border-rule pt-5 md:col-span-3 lg:col-span-3"
                    >
                      <dt className="order-2 text-body text-muted">{r.label}</dt>
                      <dd className="order-1 font-display text-h1">
                        <StatCounter value={r.value} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            {c.testimonial && (
              <Reveal className={c.results.length ? "container-site mt-20" : "container-site"}>
                <figure className="mx-auto flex max-w-4xl flex-col gap-8">
                  <blockquote className="font-display text-h2">
                    <p>&ldquo;{c.testimonial.quote}&rdquo;</p>
                  </blockquote>
                  <figcaption className="flex items-center gap-4">
                    <span className="relative size-14 overflow-hidden rounded-full bg-signal">
                      {c.testimonial.photo && <Picture image={c.testimonial.photo} sizes="56px" />}
                    </span>
                    <span>
                      <span className="block">{c.testimonial.name}</span>
                      <span className="text-small text-muted">
                        {c.testimonial.title}, {c.testimonial.company}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            )}
          </TrackOnView>
        </section>
      )}

      {(c.credits.length > 0 || c.services.length > 0) && (
        <section aria-label="Credits" className="grid-site gap-y-10 border-t border-rule py-16">
          {c.credits.length > 0 && (
            <div className="col-span-full md:col-span-3 lg:col-span-6">
              <h2 className="label-mono text-muted">Credits</h2>
              <ul className="mt-4 flex flex-col gap-2">
                {c.credits.map((m) => (
                  <li key={m.name} className="flex justify-between gap-4 border-b border-rule pb-2">
                    <span>
                      {m.slug ? (
                        <Link href={`/studio#${m.slug}`} className="hover:text-accent">
                          {m.name}
                        </Link>
                      ) : (
                        m.name
                      )}
                    </span>
                    <span className="text-muted">{m.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {c.services.length > 0 && (
            <div className="col-span-full md:col-span-3 lg:col-span-5 lg:col-start-8">
              <h2 className="label-mono text-muted">Services used</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {c.services.map((s) => (
                  <li key={s.href}>
                    <Link
                      href={s.href}
                      className="inline-flex h-11 items-center rounded-pill border border-rule px-4 text-small hover:border-fg"
                    >
                      {s.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Next project */}
      {c.next ? (
        <section aria-label="Next project">
          <Link
            href={`/work/${c.next.slug}`}
            className="group relative block h-[70svh] overflow-hidden"
            data-cursor="Next"
          >
            <ViewTransition name={`work-${c.next.slug}`} share="morph" default="none">
              <div className="absolute inset-0 transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.03]">
                <MediaFill media={c.next.media} sizes="100vw" />
              </div>
            </ViewTransition>
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 container-site flex flex-col gap-3 pb-10 md:pb-16">
              <span className="label-mono text-paper/70">Next project · {c.next.client}</span>
              <span className="max-w-4xl font-display text-h1 text-paper">{c.next.title}</span>
            </div>
          </Link>
        </section>
      ) : (
        <section className="container-site py-section">
          <Button href={START_HREF} size="lg">
            Start a project
          </Button>
        </section>
      )}
    </PageTransition>
  );
}
