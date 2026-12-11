import { ArticleCard } from "@/components/insights/ArticleCard";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { ArticleCard as ArticleCardT } from "@/lib/content/types";

export function InsightsTeaser({ articles }: { articles: ArticleCardT[] }) {
  if (!articles.length) return null;
  return (
    <section aria-labelledby="insights" className="py-section">
      <SectionHeader
        id="insights"
        label="Insights"
        title={
          <>
            Notes from the <em className="text-muted not-italic">studio.</em>
          </>
        }
        aside={
          <Button href="/insights" variant="ghost">
            All insights
          </Button>
        }
      />
      <ul className="grid-site mt-16 gap-y-14">
        {articles.slice(0, 3).map((a, i) => (
          <li key={a.slug} className="col-span-full md:col-span-3 lg:col-span-4">
            <Reveal delay={i * 100}>
              <ArticleCard article={a} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
