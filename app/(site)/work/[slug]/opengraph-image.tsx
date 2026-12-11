import { getCaseStudy } from "@/lib/content";
import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/seo/og-card";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Beazyn case study";

/** Social card per case study: client up top, the project line as the headline. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCaseStudy(slug);
  return ogCard({
    eyebrow: c?.client ?? "Selected work",
    title: c?.title ?? "Selected work",
    footer: "Case study · beazyn.com",
  });
}
