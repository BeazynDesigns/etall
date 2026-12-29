import type { MetadataRoute } from "next";
import { getArticleSlugs, getWork, isPreview } from "@/lib/content";
import { LEGAL } from "@/lib/legal";
import { SERVICE_SLUGS } from "@/lib/sanity/constants";
import { SITE_URL } from "@/lib/seo/JsonLd";
import { INSIGHTS_MIN_ARTICLES } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Never advertise design-preview sample pages to search engines.
  // Projects are real in every mode; sample articles stay out of the sitemap.
  const [work, articles] = await Promise.all([getWork(), isPreview ? [] : getArticleSlugs()]);
  // Every entry carries the build date: Google uses lastmod (and ignores changefreq/priority).
  const lastModified = new Date();
  const statics = ["", "/work", "/services", "/studio", "/studio/careers", "/make", "/start", "/contact"];
  return [
    ...statics.map((p) => ({
      url: `${SITE_URL}${p}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : 0.8,
    })),
    ...SERVICE_SLUGS.map((s) => ({ url: `${SITE_URL}/services/${s}`, lastModified, priority: 0.8 })),
    // Case studies list their cover image too, so the portfolio can surface in Google Images.
    ...work.map((w) => ({
      url: `${SITE_URL}/work/${w.slug}`,
      lastModified,
      priority: 0.9,
      ...(w.media.image.src ? { images: [`${SITE_URL}${w.media.image.src.src}`] } : {}),
    })),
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
