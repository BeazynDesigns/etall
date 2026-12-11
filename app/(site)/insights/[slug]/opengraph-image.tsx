import { getArticle } from "@/lib/content";
import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/seo/og-card";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Beazyn insight";

/** Articles set their own openGraph, which drops the inherited card, so they carry one here. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticle(slug);
  return ogCard({
    eyebrow: "Insights",
    title: a?.title ?? "Insights",
    footer: a ? `${a.author.name} · beazyn.com` : "beazyn.com",
  });
}
