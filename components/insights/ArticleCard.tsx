import Link from "next/link";
import { Picture } from "@/components/media/Media";
import type { ArticleCard as ArticleCardT } from "@/lib/content/types";

const CATEGORY = { article: "Article", report: "Report", "market-notes": "Africa market notes" } as const;

export const formatDate = (iso: string) =>
  iso
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "Africa/Lagos",
      }).format(new Date(iso))
    : "";

export function ArticleCard({
  article,
  headingLevel = "h3",
}: {
  article: ArticleCardT;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex flex-col gap-5">
      <div className="relative aspect-[3/2] overflow-hidden rounded-surface bg-surface" data-cursor="Read">
        <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.04]">
          {article.cover && <Picture image={article.cover} sizes="(min-width: 1024px) 33vw, 100vw" />}
        </div>
      </div>
      <p className="flex flex-wrap gap-x-3 label-mono text-muted">
        <span>{CATEGORY[article.category]}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
        <span aria-hidden="true">·</span>
        <span>{article.readingMinutes} min read</span>
      </p>
      <Heading className="text-h3">
        <Link href={`/insights/${article.slug}`} className="after:absolute after:inset-0 after:content-['']">
          {article.title}
        </Link>
      </Heading>
      <p className="text-body text-muted">{article.excerpt}</p>
    </article>
  );
}
