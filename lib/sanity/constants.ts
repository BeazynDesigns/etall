/** Shared between Studio schemas and the site, so filters and labels never drift. */

export const DISCIPLINES = [
  { title: "Brand", value: "brand" },
  { title: "Web", value: "web" },
  { title: "App", value: "app" },
  { title: "AI", value: "ai" },
  { title: "Campaign", value: "campaign" },
  { title: "Merch", value: "merch" },
] as const;

export const INDUSTRIES = [
  { title: "Fintech", value: "fintech" },
  { title: "Retail and e-commerce", value: "retail" },
  { title: "Fashion and beauty", value: "fashion" },
  { title: "Food and beverage", value: "food" },
  { title: "Real estate", value: "real-estate" },
  { title: "Media and entertainment", value: "media" },
  { title: "Health", value: "health" },
  { title: "Education", value: "education" },
  { title: "Logistics and mobility", value: "logistics" },
  { title: "Energy", value: "energy" },
  { title: "Public sector and NGO", value: "public" },
  { title: "Technology and SaaS", value: "technology" },
] as const;

export const SERVICE_SLUGS = ["brand", "digital", "ai", "growth", "make"] as const;

export const ARTICLE_CATEGORIES = [
  { title: "Article", value: "article" },
  { title: "Report", value: "report" },
  { title: "Africa market notes", value: "market-notes" },
] as const;

export const BEAZIFY_CATEGORIES = [
  { title: "Cards and stationery", value: "cards" },
  { title: "Stickers", value: "stickers" },
  { title: "Marketing print", value: "marketing" },
  { title: "Signage and banners", value: "signage" },
  { title: "Apparel and merchandise", value: "apparel" },
  { title: "Packaging", value: "packaging" },
  { title: "Corporate gifting", value: "gifting" },
] as const;

export const SOCIAL_PLATFORMS = [
  { title: "Instagram", value: "instagram" },
  { title: "X (Twitter)", value: "x" },
  { title: "LinkedIn", value: "linkedin" },
  { title: "Facebook", value: "facebook" },
  { title: "Behance", value: "behance" },
  { title: "Dribbble", value: "dribbble" },
  { title: "YouTube", value: "youtube" },
  { title: "TikTok", value: "tiktok" },
] as const;
