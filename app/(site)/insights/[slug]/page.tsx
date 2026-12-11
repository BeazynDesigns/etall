import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/components/insights/ArticleCard";
import { NewsletterForm } from "@/components/insights/NewsletterForm";
import { Picture } from "@/components/media/Media";
import { PageTransition } from "@/components/motion/PageTransition";
import { NextStep } from "@/components/page/NextStep";
import { ReadingProgress, ShareButton } from "@/components/work/CaseStudyChrome";
import { getArticle, getArticleSlugs } from "@/lib/content";
import { getSettings } from "@/lib/content/settings";
import type { ArticleBlock } from "@/lib/content/types";
import { breadcrumbs, JsonLd, SITE_URL } from "@/lib/seo/JsonLd";
import { START_HREF } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return {};
  return {
    title: a.seo?.title ?? a.title,
    description: a.seo?.description ?? a.excerpt,
    alternates: { canonical: `/insights/${slug}` },
    openGraph: { type: "article", publishedTime: a.publishedAt, authors: [a.author.name] },
  };
}

function Block({ b }: { b: ArticleBlock }) {
  switch (b.type) {
    case "h2":
      return (
        <h2 id={b.id} className="mt-8 scroll-mt-28 text-h2">
          {b.text}
        </h2>
      );
    case "h3":
      return (
        <h3 id={b.id} className="mt-4 scroll-mt-28 text-h3">
          {b.text}
        </h3>
      );
    case "quote":
      return (
        <blockquote className="my-6 border-l-2 border-signal-magenta-bright pl-6 font-display text-h3">
          <p>{b.text}</p>
        </blockquote>
      );
    case "list": {
      const L = b.ordered ? "ol" : "ul";
      return (
        <L className={`flex flex-col gap-2 pl-6 ${b.ordered ? "list-decimal" : "list-disc"}`}>
          {b.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </L>
      );
    }
    case "figure":
      return (
        <figure className="my-6 flex flex-col gap-3">
          <div className="relative aspect-[16/10] overflow-hidden rounded-surface bg-surface">
            <Picture image={b.image} sizes="(min-width: 1024px) 60vw, 100vw" />
          </div>
          {b.caption && <figcaption className="text-small text-muted">{b.caption}</figcaption>}
        </figure>
      );
    default:
      return <p>{b.text}</p>;
  }
}

export default async function ArticlePage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const [a, settings] = await Promise.all([getArticle(slug), getSettings()]);
  if (!a) notFound();
  const toc = a.body.filter((b): b is Extract<ArticleBlock, { type: "h2" }> => b.type === "h2");

  return (
    <PageTransition>
      <ReadingProgress />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title,
            description: a.excerpt,
            datePublished: a.publishedAt,
            author: { "@type": "Person", name: a.author.name },
            publisher: {
              "@type": "Organization",
              name: "Beazyn",
              url: SITE_URL,
              logo: `${SITE_URL}/brand/beazyn-mark.svg`,
            },
            mainEntityOfPage: `${SITE_URL}/insights/${slug}`,
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
            { name: a.title, path: `/insights/${slug}` },
          ]),
        ]}
      />
      <article>
        <header className="grid-site gap-y-6 pt-[calc(var(--safe-top)+7rem)] md:pt-40">
          <nav aria-label="Breadcrumb" className="col-span-full label-mono text-muted">
            <Link href="/insights" transitionTypes={["nav-back"]} className="hover:text-fg">
              Insights
            </Link>
          </nav>
          <h1 className="col-span-full text-h1 lg:col-span-10">{a.title}</h1>
          <p className="col-span-full max-w-2xl text-lead text-muted">{a.excerpt}</p>
          <div className="col-span-full flex flex-wrap items-center gap-x-6 gap-y-3 text-small">
            <span>
              By {a.author.name}
              {a.author.role ? `, ${a.author.role}` : ""}
            </span>
            <time dateTime={a.publishedAt} className="text-muted">
              {formatDate(a.publishedAt)}
            </time>
            <span className="text-muted">{a.readingMinutes} min read</span>
            <ShareButton title={a.title} />
          </div>
        </header>
        {a.cover && (
          <div className="container-site mt-12">
            <div className="relative aspect-[16/9] overflow-hidden rounded-surface bg-surface">
              <Picture image={a.cover} sizes="100vw" priority />
            </div>
          </div>
        )}
        <div className="grid-site mt-16 gap-y-10">
          <aside className="col-span-full lg:col-span-3">
            <div className="flex flex-col gap-6 lg:sticky lg:top-28">
              {a.tldr && (
                <details className="group rounded-card bg-surface p-5" open>
                  <summary className="cursor-pointer list-none label-mono">TL;DR</summary>
                  <p className="mt-3 text-small">{a.tldr}</p>
                </details>
              )}
              {toc.length > 1 && (
                <nav aria-label="Contents">
                  <p className="label-mono text-muted">Contents</p>
                  <ol className="mt-3 flex flex-col gap-2 text-small">
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="text-muted hover:text-fg">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
            </div>
          </aside>
          <div className="col-span-full flex max-w-[68ch] flex-col gap-5 text-lead lg:col-span-7 lg:col-start-5">
            {a.body.map((b, i) => (
              <Block key={i} b={b} />
            ))}
            {a.relatedServices.length > 0 && (
              <p className="mt-10 border-t border-rule pt-6 text-body text-muted">
                Related:{" "}
                {a.relatedServices.map((s, i) => (
                  <span key={s.href}>
                    {i > 0 && ", "}
                    <Link href={s.href} className="text-fg underline underline-offset-4">
                      {s.label}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </article>
      <NewsletterForm email={settings.email} />
      <NextStep
        title="Want this thinking on your project?"
        href={START_HREF}
        cta="Start a project"
        secondary={{ href: "/insights", label: "More insights" }}
      />
    </PageTransition>
  );
}
