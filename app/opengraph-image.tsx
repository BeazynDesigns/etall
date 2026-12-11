import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/seo/og-card";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Beazyn: brand and technology studio, Lagos";

/** Site-wide social card; pages without their own image inherit it. */
export default function Image() {
  return ogCard({
    eyebrow: "Brand and technology studio",
    title: "Brands, apps and things you can hold.",
    footer: "beazyn.com · Ikeja, Lagos",
  });
}
