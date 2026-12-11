import "server-only";
import {
  getArticles,
  getBeazifyProducts,
  getCaseStudy,
  getGeneralFaqs,
  getService,
  getServices,
  getStudio,
  getWork,
} from "@/lib/content";
import { formatNaira, formatUsd } from "@/lib/content/labels";
import { getSettings } from "@/lib/content/settings";

/** One retrievable fact-chunk of the site's own content (brief §6.1: RAG over the CMS only). */
export type Doc = {
  id: string;
  kind: "work" | "service" | "faq" | "insight" | "studio" | "product" | "contact";
  title: string;
  url: string;
  text: string;
};

export async function buildCorpus(): Promise<Doc[]> {
  const [settings, work, services, articles, products, studio, generalFaqs] = await Promise.all([
    getSettings(),
    getWork(),
    getServices(),
    getArticles(),
    getBeazifyProducts(),
    getStudio(),
    getGeneralFaqs(),
  ]);
  const docs: Doc[] = [];

  docs.push({
    id: "contact",
    kind: "contact",
    title: "Contact Beazyn",
    url: "/contact",
    text: `Email ${settings.email}. Phone ${settings.phones.map((p) => p.display).join(", ")}. Studio: ${[settings.address.street, settings.address.locality, settings.address.region, settings.address.country].join(", ")}. Start a project at /start.`,
  });
  if (studio.intro.length || studio.values.length)
    docs.push({
      id: "studio",
      kind: "studio",
      title: "About the studio",
      url: "/studio",
      text: [...studio.intro, ...studio.values.map((v) => `${v.title}: ${v.body}`)].join(" "),
    });

  const details = await Promise.all(work.map((w) => getCaseStudy(w.slug)));
  for (const c of details) {
    if (!c) continue;
    docs.push({
      id: `work:${c.slug}`,
      kind: "work",
      title: `${c.client}: ${c.title}`,
      url: `/work/${c.slug}`,
      text: [
        `Client ${c.client}, ${c.year ?? ""}, industry ${c.industry ?? ""}, disciplines ${c.disciplines.join(", ")}.`,
        c.snapshot &&
          `Challenge: ${c.snapshot.challenge} What we did: ${c.snapshot.whatWeDid} Result: ${c.snapshot.result}`,
        c.tldr,
        c.results.length && `Results: ${c.results.map((r) => `${r.value} ${r.label}`).join("; ")}.`,
        c.beazify?.summary && `Made with Beazify: ${c.beazify.summary}`,
      ]
        .filter(Boolean)
        .join(" "),
    });
  }

  const svcDetails = await Promise.all(services.map((s) => getService(s.slug)));
  for (const s of svcDetails) {
    if (!s) continue;
    docs.push({
      id: `service:${s.slug}`,
      kind: "service",
      title: s.title,
      url: `/services/${s.slug}`,
      text: [
        `${s.title}: ${s.promise}`,
        `Includes: ${s.deliverables.join(", ")}.`,
        s.timeline && `Typical timeline: ${s.timeline}.`,
        s.startingPrice
          ? `Published price: engagements from ${formatUsd(s.startingPrice)}.`
          : "No published price; a strategist quotes after a call.",
        s.poweredByBeazify && "Produced by Beazify, our sister company.",
        ...s.problem,
      ]
        .filter(Boolean)
        .join(" "),
    });
    s.faqs.forEach((f, i) =>
      docs.push({
        id: `faq:${s.slug}:${i}`,
        kind: "faq",
        title: f.question,
        url: `/services/${s.slug}#faqs`,
        text: `${f.question} ${f.answer.join(" ")}`,
      }),
    );
  }
  generalFaqs.forEach((f, i) =>
    docs.push({
      id: `faq:general:${i}`,
      kind: "faq",
      title: f.question,
      url: "/services#faqs",
      text: `${f.question} ${f.answer.join(" ")}`,
    }),
  );

  for (const a of articles)
    docs.push({
      id: `insight:${a.slug}`,
      kind: "insight",
      title: a.title,
      url: `/insights/${a.slug}`,
      text: `${a.title}. ${a.excerpt} By ${a.author.name}.`,
    });

  docs.push({
    id: "beazify",
    kind: "product",
    title: "Make, with Beazify (print and merchandise)",
    url: "/make",
    text: `${settings.beazify.oneLiner} Products include: ${products.map((p) => `${p.name}${p.startingPrice ? ` from ${formatNaira(p.startingPrice)} for ${p.baseQty} ${p.unit}` : ""}${p.turnaround ? ` (${p.turnaround})` : ""}`).join("; ")}. Corporate gifting with bulk pricing and delivery across Nigeria.`,
  });
  return docs;
}
