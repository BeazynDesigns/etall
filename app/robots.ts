import type { MetadataRoute } from "next";
import { isPreview } from "@/lib/content";
import { SITE_URL } from "@/lib/seo/JsonLd";

export default function robots(): MetadataRoute.Robots {
  // Preview builds (sample content) are never indexed.
  if (isPreview) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/studio-admin", "/styleguide", "/api/", "/search"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
