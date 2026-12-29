import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/motion/PageTransition";
import { formatDate } from "@/components/insights/ArticleCard";
import { getLegal, LEGAL } from "@/lib/legal";
import { metaDescription } from "@/lib/seo/meta";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";

export function generateStaticParams() {
  return LEGAL.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = getLegal(slug);
  return d
    ? {
        title: d.title,
        description: metaDescription(
          d.summary,
          `Read the ${d.title.toLowerCase()} for beazyn.com, from Beazyn Agencies Limited, Lagos.`,
        ),
        alternates: { canonical: `/legal/${slug}` },
      }
    : {};
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  const d = getLegal(slug);
  if (!d) notFound();
  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: d.title, path: `/legal/${slug}` },
        ])}
      />
      <article className="grid-site gap-y-10 pt-[calc(var(--safe-top)+7rem)] pb-section md:pt-40">
        <header className="col-span-full flex flex-col gap-4 lg:col-span-8">
          <p className="label-mono text-muted">
            Legal · Updated <time dateTime={d.updated}>{formatDate(d.updated)}</time>
          </p>
          <h1 className="text-h1">{d.title}</h1>
          <p className="text-lead text-muted">{d.summary}</p>
        </header>
        <nav
          aria-label="Legal pages"
          className="col-span-full flex flex-wrap content-start items-start gap-2 self-start lg:sticky lg:top-28 lg:col-span-3 lg:row-start-2"
        >
          {LEGAL.map((x) => (
            <Link
              key={x.slug}
              href={`/legal/${x.slug}`}
              aria-current={x.slug === slug ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-pill border border-rule px-4 text-small aria-[current=page]:bg-fg aria-[current=page]:text-bg"
            >
              {x.title}
            </Link>
          ))}
        </nav>
        <div className="col-span-full flex max-w-[68ch] flex-col gap-10 lg:col-span-7 lg:col-start-5 lg:row-start-2">
          {d.sections.map((s) => (
            <section key={s.h} className="flex flex-col gap-3">
              <h2 className="text-h3">{s.h}</h2>
              {s.p.map((p, i) => (
                <p key={i} className="text-body text-muted">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </PageTransition>
  );
}
