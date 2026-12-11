import { getArticles, getServices, getWork } from "@/lib/content";

export type SearchDoc = {
  title: string;
  href: string;
  kind: "Work" | "Service" | "Insight" | "Page";
  text: string;
};

const PAGES: SearchDoc[] = [
  {
    title: "Start a project",
    href: "/start",
    kind: "Page",
    text: "brief builder book a call budget timeline quote proposal",
  },
  {
    title: "Make, with Beazify",
    href: "/make",
    kind: "Page",
    text: "print merchandise merch tee tote flyer banner signage packaging gifting beazify order",
  },
  { title: "Studio", href: "/studio", kind: "Page", text: "about team values process lagos people careers" },
  {
    title: "Careers",
    href: "/studio/careers",
    kind: "Page",
    text: "jobs hiring roles apply designer engineer",
  },
  {
    title: "Contact",
    href: "/contact",
    kind: "Page",
    text: "email phone whatsapp address ikeja lagos office",
  },
  {
    title: "Privacy policy",
    href: "/legal/privacy",
    kind: "Page",
    text: "privacy data gdpr ndpa ccpa cookies",
  },
];

/** Lexical site search over published content (Phase 7 adds semantic search on top). */
export async function buildIndex(): Promise<SearchDoc[]> {
  const [work, services, articles] = await Promise.all([getWork(), getServices(), getArticles()]);
  return [
    ...work.map((w) => ({
      title: `${w.client}: ${w.title}`,
      href: `/work/${w.slug}`,
      kind: "Work" as const,
      text: [w.disciplines.join(" "), w.industry, w.headlineResult?.label].join(" "),
    })),
    ...services.map((s) => ({
      title: s.title,
      href: `/services/${s.slug}`,
      kind: "Service" as const,
      text: [s.promise, s.deliverables.join(" ")].join(" "),
    })),
    ...articles.map((a) => ({
      title: a.title,
      href: `/insights/${a.slug}`,
      kind: "Insight" as const,
      text: a.excerpt,
    })),
    ...PAGES,
  ];
}

const tokens = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);

export function search(index: SearchDoc[], q: string, limit = 12) {
  const qt = tokens(q);
  if (!qt.length) return [];
  return index
    .map((d) => {
      const title = tokens(d.title);
      const body = tokens(d.text);
      let score = 0;
      for (const t of qt) {
        if (title.some((w) => w.startsWith(t))) score += 3;
        else if (body.some((w) => w.startsWith(t))) score += 1;
      }
      return { d, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.d);
}
