import type { MetadataRoute } from "next";
import { getArticleSlugs, getCaseStudySlugs, isPreview } from "@/lib/content";
import { LEGAL } from "@/lib/legal";
import { SERVICE_SLUGS } from "@/lib/sanity/constants";
import { SITE_URL } from "@/lib/seo/JsonLd";
import { INSIGHTS_MIN_ARTICLES } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Never advertise design-preview sample pages to search engines.
  // Projects are real in every mode; sample articles stay out of the sitemap.
  const [work, articles] = await Promise.all([getCaseStudySlugs(), isPreview ? [] : getArticleSlugs()]);
  const statics = ["", "/work", "/services", "/studio", "/studio/careers", "/make", "/start", "/contact"];
  return [
    ...statics.map((p) => ({
      url: `${SITE_URL}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : 0.8,
    })),
    ...SERVICE_SLUGS.map((s) => ({ url: `${SITE_URL}/services/${s}`, priority: 0.8 })),
    ...work.map((s) => ({ url: `${SITE_URL}/work/${s}`, priority: 0.9 })),
    // Insights is advertised only once it has enough real articles.
    ...(articles.length >= INSIGHTS_MIN_ARTICLES
      ? [
          { url: `${SITE_URL}/insights`, priority: 0.7 },
          ...articles.map((s) => ({ url: `${SITE_URL}/insights/${s}`, priority: 0.6 })),
        ]
      : []),
    ...LEGAL.map((d) => ({ url: `${SITE_URL}/legal/${d.slug}`, priority: 0.2 })),
  ];
}
