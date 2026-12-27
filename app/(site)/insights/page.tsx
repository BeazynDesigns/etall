import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard, formatDate } from "@/components/insights/ArticleCard";
import { NewsletterForm } from "@/components/insights/NewsletterForm";
import { Picture } from "@/components/media/Media";
import { PageTransition } from "@/components/motion/PageTransition";
import { Reveal } from "@/components/motion/Reveal";
import { NextStep } from "@/components/page/NextStep";
import { PageHeader } from "@/components/page/PageHeader";
import { getArticles } from "@/lib/content";
import { getSettings } from "@/lib/content/settings";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";
import { INSIGHTS_MIN_ARTICLES, START_HREF } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const articles = await getArticles();
  return {
    title: "Insights",
    description:
      "Articles, reports and Africa market notes from Beazyn on brand, product, AI and making things.",
    alternates: { canonical: "/insights" },
    // Kept out of search until it has enough real articles (it is out of the menu until then too).
    robots: articles.length >= INSIGHTS_MIN_ARTICLES ? undefined : { index: false, follow: true },
  };
}

export default async function InsightsPage() {
  const [articles, settings] = await Promise.all([getArticles(), getSettings()]);
  const [lead, ...rest] = articles;
  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Insights", path: "/insights" },
        ])}
      />
      <PageHeader
        label="Insights"
        title={
          <>
            What we&apos;re learning, <em className="accent">written down.</em>
          </>
        }
        lead="Articles, reports and Africa market notes from the studio."
      />
      {lead ? (
        <>
          <article className="group relative grid-site items-center gap-y-8 pb-section">
            <div
              className="relative col-span-full aspect-[4/3] overflow-hidden rounded-surface bg-surface lg:col-span-7"
              data-cursor="Read"
            >
              {lead.cover && <Picture image={lead.cover} sizes="(min-width: 1024px) 58vw, 100vw" priority />}
            </div>
            <div className="col-span-full flex flex-col gap-5 lg:col-span-5">
              <p className="label-mono text-muted">
                Latest · <time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time> ·{" "}
                {lead.readingMinutes} min read
              </p>
              <h2 className="text-h2">
                <Link
                  href={`/insights/${lead.slug}`}
                  className="after:absolute after:inset-0 after:content-['']"
                >
                  {lead.title}
                </Link>
              </h2>
              <p className="text-lead text-muted">{lead.excerpt}</p>
              <p className="text-small">
                By {lead.author.name}
                {lead.author.role ? `, ${lead.author.role}` : ""}
              </p>
            </div>
          </article>
          {rest.length > 0 && (
            <ul className="grid-site gap-y-14 border-t border-rule pt-16">
              {rest.map((a, i) => (
                <li key={a.slug} className="col-span-full md:col-span-3 lg:col-span-4">
                  <Reveal delay={(i % 3) * 100}>
                    <ArticleCard article={a} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="container-site text-lead text-muted">
          Our first pieces are being written. Subscribe below and we&apos;ll send them as they land.
        </p>
      )}
      <NewsletterForm email={settings.email} />
      <NextStep
        title="Reading about a problem you have? Let's solve it."
        href={START_HREF}
        cta="Start a project"
      />
    </PageTransition>
  );
}
