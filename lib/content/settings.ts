import { sanityFetch } from "@/lib/sanity/fetch";
import { SETTINGS_QUERY } from "@/lib/sanity/queries";
import { site } from "@/lib/site";

export type Settings = {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  email: string;
  phones: { display: string; href: string }[];
  whatsappHref: string | null;
  address: { street: string; locality: string; region: string; country: string; mapUrl: string | null };
  socials: { name: string; href: string }[];
  calLink: string | null;
  beazify: { url: string; oneLiner: string; referralCode: string | null };
};

const PLATFORM_NAMES: Record<string, string> = {
  instagram: "Instagram",
  x: "X (Twitter)",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  behance: "Behance",
  dribbble: "Dribbble",
  youtube: "YouTube",
  tiktok: "TikTok",
};

/** A WhatsApp chat link that opens with a ready-typed first message. */
function waLink(number: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(site.whatsappMessage)}`;
}

/** Verified facts from lib/site.ts, used until (and wherever) Sanity is empty. */
const fallback: Settings = {
  name: site.name,
  legalName: site.legalName,
  tagline: site.tagline,
  description: site.description,
  email: site.email,
  phones: site.phones.map((p) => ({ ...p })),
  whatsappHref: waLink(site.whatsapp),
  address: { ...site.address, mapUrl: null },
  socials: site.socials.map((s) => ({ ...s })),
  calLink: site.calLink,
  beazify: { url: site.beazify.url, oneLiner: site.beazify.oneLiner, referralCode: null },
};

/** Studio settings from Sanity, field by field over the verified fallback. */
export async function getSettings(): Promise<Settings> {
  const s = await sanityFetch({ query: SETTINGS_QUERY, tags: ["siteSettings"] });
  if (!s) return fallback;
  const phones = (s.phones ?? []).flatMap((p) =>
    p.display && p.e164 ? [{ display: p.display, href: `tel:${p.e164}` }] : [],
  );
  const socials = (s.socials ?? []).flatMap((x) =>
    x.platform && x.url ? [{ name: PLATFORM_NAMES[x.platform] ?? x.platform, href: x.url }] : [],
  );
  return {
    name: s.title ?? fallback.name,
    legalName: s.legalName ?? fallback.legalName,
    tagline: s.tagline ?? fallback.tagline,
    description: s.description ?? fallback.description,
    email: s.email ?? fallback.email,
    phones: phones.length ? phones : fallback.phones,
    whatsappHref: s.whatsapp ? waLink(s.whatsapp) : fallback.whatsappHref,
    address: {
      street: s.address?.street ?? fallback.address.street,
      locality: s.address?.locality ?? fallback.address.locality,
      region: s.address?.region ?? fallback.address.region,
      country: s.address?.country ?? fallback.address.country,
      mapUrl: s.address?.mapUrl ?? null,
    },
    socials: socials.length ? socials : fallback.socials,
    calLink: s.calLink ?? fallback.calLink,
    beazify: {
      url: s.beazifyUrl ?? fallback.beazify.url,
      oneLiner: s.beazifyOneLiner ?? fallback.beazify.oneLiner,
      referralCode: s.beazifyReferralCode ?? null,
    },
  };
}

/** Beazify deep link with UTM attribution (brief §7.2 Phase A). */
export function beazifyLink(base: string, path = "/", referralCode?: string | null, content?: string) {
  const url = new URL(path, base);
  url.searchParams.set("utm_source", "beazyn");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "make");
  if (content) url.searchParams.set("utm_content", content);
  if (referralCode) url.searchParams.set("ref", referralCode);
  return url.toString();
}
