/**
 * Facts used across the site until Sanity siteSettings lands in Phase 2.
 * Only verified values live here (old site audit + brief). Anything unconfirmed is flagged.
 */
export const site = {
  name: "Beazyn",
  legalName: "Beazyn Agencies Limited",
  url: "https://beazyn.com",
  description:
    "Beazyn is a brand and technology studio in Lagos. We design brands, build products and make them real, with print and merchandise through our sister company Beazify.",
  tagline:
    "Strategy, design, software and production under one roof. Your idea leaves as a brand people trust, a product people use, and things people keep.",
  email: "info@beazyn.com",
  phones: [
    { display: "+234 704 444 8894", href: "tel:+2347044448894" },
    { display: "+234 707 300 0029", href: "tel:+2347073000029" },
  ],
  /** WhatsApp chat (dial format). */
  whatsapp: "+2347073000029",
  address: {
    street: "",
    locality: "Lekki",
    region: "Lagos",
    country: "Nigeria",
  },
  timeZone: "Africa/Lagos",
  socials: [
    { name: "Instagram", href: "https://www.instagram.com/beazyn" },
    { name: "X (Twitter)", href: "https://x.com/beazyn2" },
    { name: "Facebook", href: "https://www.facebook.com/beazyn" },
  ],
  beazify: {
    url: "https://beazify.com",
    oneLiner:
      "Beazify is the print-on-demand platform for branding, print, banners, flyers, merchandise and corporate gifting, from the team behind Beazyn.",
  },
} as const;

/** Primary IA (brief §3). Same items and order in desktop nav and mobile home screen. */
export const primaryNav = [
  { label: "Work", href: "/work", glyph: "work" },
  { label: "Services", href: "/services", glyph: "services" },
  { label: "Studio", href: "/studio", glyph: "studio" },
  { label: "Insights", href: "/insights", glyph: "insights" },
  { label: "Make", href: "/make", glyph: "make", endorsement: "Beazify" },
] as const;

/** Main conversion route (brief §5.7). Built in Phase 7. */
export const START_HREF = "/start";

/** Menu = primary nav + Contact, same order on desktop list and mobile home screen. */
export const menuNav = [...primaryNav, { label: "Contact", href: "/contact", glyph: "contact" }] as const;

export const serviceNav = [
  { label: "Brand", href: "/services/brand" },
  { label: "Digital", href: "/services/digital" },
  { label: "AI", href: "/services/ai" },
  { label: "Growth", href: "/services/growth" },
  { label: "Make, with Beazify", href: "/services/make" },
] as const;
