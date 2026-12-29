import { sanityFetch } from "@/lib/sanity/fetch";
import {
  ARTICLE_QUERY,
  ARTICLE_SLUGS_QUERY,
  ARTICLES_QUERY,
  BEAZIFY_PRODUCTS_QUERY,
  CASE_STUDY_QUERY,
  CASE_STUDY_SLUGS_QUERY,
  CLIENT_LOGOS_QUERY,
  FEATURED_WORK_QUERY,
  GENERAL_FAQS_QUERY,
  SERVICE_QUERY,
  SERVICES_QUERY,
  SETTINGS_QUERY,
  TEAM_QUERY,
  TESTIMONIALS_QUERY,
  ROLES_QUERY,
  WORK_INDEX_QUERY,
} from "@/lib/sanity/queries";
import { BEAZIFY_CATALOG } from "./beazify-catalog";
import { BEAZIFY_IMAGE } from "./beazify-images";
import { TEAM } from "./team";
import { TESTIMONIALS } from "./testimonials";
import * as demo from "./demo";
import {
  portfolioCaseStudy,
  portfolioClients,
  portfolioFeatured,
  portfolioForService,
  portfolioWork,
} from "./portfolio";
import { GENERAL_FAQS, SERVICE_GUIDE, SERVICES } from "./services";
import { STUDIO } from "./studio";
import type {
  Article,
  ArticleBlock,
  ArticleCard,
  BeazifyProduct,
  CaseStudy,
  ClientLogo,
  Faq,
  Img,
  ImageSource,
  Media,
  Service,
  ServiceDetail,
  ServiceSlug,
  SolutionBlock,
  Stat,
  TeamMember,
  Testimonial,
  WorkCard,
} from "./types";

/**
 * Content repository. Real CMS content always wins. Next comes the real portfolio bundled
 * with the site (lib/content/portfolio.ts), in every mode. Sample content (people, quotes,
 * numbers, articles) is used only in design-preview mode (NEXT_PUBLIC_DEMO_CONTENT=1).
 * Otherwise empty results hide sections.
 */
export const isPreview = demo.DEMO;

/* ------------------------------------------------------------------ mappers */

type SImg =
  | {
      alt?: string | null;
      caption?: string | null;
      asset?: { metadata?: { lqip?: string | null } | null } | null;
    }
  | null
  | undefined;
type SMedia = { image?: SImg; muxPlaybackId?: string | null; hasSpeech?: boolean | null } | null | undefined;
type Block = {
  _type?: string;
  style?: string;
  listItem?: string;
  level?: number;
  children?: { text?: string }[];
} & Record<string, unknown>;

const img = (x: SImg, seed = "image"): Img =>
  x?.asset
    ? { source: x as unknown as ImageSource, alt: x.alt ?? "", lqip: x.asset.metadata?.lqip ?? undefined }
    : { alt: x?.alt ?? "", art: { seed, tone: "graphite" } };

const media = (m: SMedia, seed: string): Media => ({
  image: img(m?.image, seed),
  muxPlaybackId: m?.muxPlaybackId ?? undefined,
  hasSpeech: m?.hasSpeech ?? undefined,
});

const blockText = (b: Block) => (b.children ?? []).map((c) => c.text ?? "").join("");

/** Simple rich text → paragraphs. */
export const paragraphs = (blocks: Block[] | null | undefined) =>
  (blocks ?? [])
    .filter((b) => b._type === "block")
    .map(blockText)
    .filter(Boolean);

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);

/** Article Portable Text → simple blocks with heading ids for the table of contents. */
function articleBlocks(blocks: Block[] | null | undefined): ArticleBlock[] {
  const out: ArticleBlock[] = [];
  for (const b of blocks ?? []) {
    if (b._type === "figure") {
      out.push({
        type: "figure",
        image: img(b as SImg, "figure"),
        caption: (b.caption as string) ?? undefined,
      });
      continue;
    }
    if (b._type !== "block") continue;
    const text = blockText(b);
    if (!text) continue;
    if (b.listItem) {
      const ordered = b.listItem === "number";
      const last = out.at(-1);
      if (last?.type === "list" && last.ordered === ordered) last.items.push(text);
      else out.push({ type: "list", ordered, items: [text] });
    } else if (b.style === "h2" || b.style === "h3") out.push({ type: b.style, text, id: slugify(text) });
    else if (b.style === "blockquote") out.push({ type: "quote", text });
    else out.push({ type: "p", text });
  }
  return out;
}

type SCard = {
  title?: string | null;
  slug?: string | null;
  client?: string | null;
  year?: number | null;
  disciplines?: string[] | null;
  industry?: string | null;
  heroMedia?: SMedia;
  cardMedia?: SMedia;
  headlineResult?: { value?: string | null; label?: string | null } | null;
};

const card = (c: SCard): WorkCard => ({
  slug: c.slug ?? "",
  title: c.title ?? "",
  client: c.client ?? "",
  year: c.year ?? undefined,
  disciplines: c.disciplines ?? [],
  industry: c.industry ?? undefined,
  media:
    c.cardMedia?.image?.asset || c.cardMedia?.muxPlaybackId
      ? media(c.cardMedia, c.slug ?? "work")
      : media(c.heroMedia, c.slug ?? "work"),
  headlineResult:
    c.headlineResult?.value && c.headlineResult.label
      ? { value: c.headlineResult.value, label: c.headlineResult.label }
      : undefined,
});

const nonEmpty = <T>(xs: T[] | null | undefined): xs is T[] => Array.isArray(xs) && xs.length > 0;

/* ------------------------------------------------------------------ work */

export async function getFeaturedWork(): Promise<WorkCard[]> {
  const data = await sanityFetch({ query: FEATURED_WORK_QUERY, tags: ["caseStudy"] });
  if (nonEmpty(data)) return data.map(card);
  return portfolioFeatured;
}

export async function getWork(): Promise<WorkCard[]> {
  const data = await sanityFetch({ query: WORK_INDEX_QUERY, tags: ["caseStudy"] });
  if (nonEmpty(data)) return data.map(card);
  return portfolioWork;
}

export async function getCaseStudySlugs(): Promise<string[]> {
  const data = await sanityFetch({ query: CASE_STUDY_SLUGS_QUERY, tags: ["caseStudy"] });
  if (nonEmpty(data)) return data.filter(Boolean) as string[];
  return portfolioWork.map((w) => w.slug);
}

/** A bundled, approved client quote for this project, when the case study has none of its own. */
function stripProject(q: (typeof TESTIMONIALS)[number]): Testimonial {
  const t = { ...q };
  delete t.project;
  return t;
}

function withBundledQuote(c: CaseStudy | null): CaseStudy | null {
  if (!c || c.testimonial) return c;
  const q = TESTIMONIALS.find((t) => t.project === c.slug);
  if (!q) return c;
  return { ...c, testimonial: stripProject(q) };
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  const c = await sanityFetch({
    query: CASE_STUDY_QUERY,
    params: { slug },
    tags: ["caseStudy", `caseStudy:${slug}`],
  });
  if (!c) return withBundledQuote(portfolioCaseStudy(slug));

  const solution: SolutionBlock[] = (c.solution ?? []).flatMap((b): SolutionBlock[] => {
    const key = (b as { _key: string })._key;
    const anyB = b as Record<string, unknown>;
    switch (b._type) {
      case "imageBlock":
        return [
          {
            _type: "imageBlock",
            _key: key,
            image: img(anyB.image as SImg, key),
            width: (anyB.width as "full") ?? "full",
          },
        ];
      case "imagePair":
        return [
          {
            _type: "imagePair",
            _key: key,
            left: img(anyB.left as SImg, `${key}l`),
            right: img(anyB.right as SImg, `${key}r`),
          },
        ];
      case "videoBlock":
        return [
          {
            _type: "videoBlock",
            _key: key,
            media: media(anyB.media as SMedia, key),
            caption: (anyB.caption as string) ?? undefined,
          },
        ];
      case "deviceMockup":
        return [
          {
            _type: "deviceMockup",
            _key: key,
            device: (anyB.device as "phone") ?? "phone",
            screens: ((anyB.screens as SImg[]) ?? []).map((s, i) => img(s, `${key}${i}`)),
            caption: (anyB.caption as string) ?? undefined,
          },
        ];
      case "beforeAfter":
        return [
          {
            _type: "beforeAfter",
            _key: key,
            before: img(anyB.before as SImg, `${key}b`),
            after: img(anyB.after as SImg, `${key}a`),
            caption: (anyB.caption as string) ?? undefined,
          },
        ];
      case "quoteBlock":
        return [
          {
            _type: "quoteBlock",
            _key: key,
            quote: (anyB.quote as string) ?? "",
            attribution: (anyB.attribution as string) ?? undefined,
          },
        ];
      case "textBlock":
        return [
          {
            _type: "textBlock",
            _key: key,
            heading: (anyB.heading as string) ?? undefined,
            body: paragraphs(anyB.body as Block[]),
          },
        ];
      default:
        return [];
    }
  });

  const t = c.testimonial;
  return {
    ...card({ ...c, client: c.client?.name, heroMedia: c.heroMedia }),
    media: media(c.heroMedia, slug),
    clientWebsite: c.client?.website ?? undefined,
    services: (c.services ?? []).map((s) => ({ label: s.title ?? "", href: `/services/${s.slug}` })),
    snapshot:
      c.snapshot?.challenge && c.snapshot.whatWeDid && c.snapshot.result
        ? { challenge: c.snapshot.challenge, whatWeDid: c.snapshot.whatWeDid, result: c.snapshot.result }
        : undefined,
    challenge: paragraphs(c.challenge as Block[]),
    process: (c.process ?? []).map((p, i) => img(p as SImg, `${slug}-p${i}`)),
    solution,
    results: (c.results ?? []).flatMap((r) =>
      r.value && r.label ? [{ value: r.value, label: r.label }] : [],
    ),
    testimonial:
      t?.quote && t.name
        ? {
            quote: t.quote,
            name: t.name,
            title: t.title ?? "",
            company: t.company ?? "",
            photo: t.photo ? img(t.photo as SImg) : undefined,
          }
        : undefined,
    credits: (c.credits ?? []).map((m) => ({
      name: m.name ?? "",
      role: m.role ?? "",
      slug: m.slug ?? undefined,
    })),
    beazify:
      c.madeWithBeazify && (c.madeWithBeazify.summary || nonEmpty(c.madeWithBeazify.gallery))
        ? {
            summary: c.madeWithBeazify.summary ?? undefined,
            gallery: (c.madeWithBeazify.gallery ?? []).map((g, i) => img(g as SImg, `${slug}-b${i}`)),
            products: (c.madeWithBeazify.products ?? []).map((p) => ({
              name: p.name ?? "",
              slug: p.slug ?? "",
              short: p.short ?? undefined,
            })),
          }
        : undefined,
    tldr: c.tldr ?? undefined,
    seo: { title: c.seo?.title ?? undefined, description: c.seo?.description ?? undefined },
    next: c.next ? card(c.next) : undefined,
  };
}

/* ------------------------------------------------------------------ services */

export async function getServices(): Promise<Service[]> {
  const data = await sanityFetch({ query: SERVICES_QUERY, tags: ["service"] });
  if (nonEmpty(data))
    return data.map((s) => ({
      slug: s.slug as ServiceSlug,
      title: s.title ?? "",
      promise: s.promise ?? "",
      deliverables: s.deliverables ?? [],
      timeline: s.timeline ?? SERVICE_GUIDE[s.slug as ServiceSlug]?.timeline,
      // Starting prices are bundled (SERVICE_GUIDE) once the owner supplies them; projects are still quoted.
      startingPrice: SERVICE_GUIDE[s.slug as ServiceSlug]?.startingPrice,
      poweredByBeazify: Boolean(s.poweredByBeazify),
    }));
  return SERVICES;
}

export async function getService(slug: string): Promise<ServiceDetail | null> {
  const s = await sanityFetch({
    query: SERVICE_QUERY,
    params: { slug },
    tags: ["service", `service:${slug}`, "faq", "caseStudy"],
  });
  if (!s) {
    const d = SERVICES.find((x) => x.slug === slug);
    return d ? { ...d, work: portfolioForService(d.slug) } : null;
  }
  return {
    slug: s.slug as ServiceSlug,
    title: s.title ?? "",
    promise: s.promise ?? "",
    deliverables: s.deliverables ?? [],
    timeline: s.timeline ?? SERVICE_GUIDE[s.slug as ServiceSlug]?.timeline,
    startingPrice: SERVICE_GUIDE[s.slug as ServiceSlug]?.startingPrice,
    poweredByBeazify: Boolean(s.poweredByBeazify),
    problem: paragraphs(s.problem as Block[]),
    processSteps: (s.processSteps ?? []).map((p) => ({ title: p.title ?? "", body: p.body ?? undefined })),
    faqs: (s.faqs ?? []).map((f) => ({
      question: f.question ?? "",
      answer: paragraphs(f.answer as Block[]),
    })),
    work: nonEmpty(s.work) ? s.work.map(card) : portfolioForService(s.slug as ServiceSlug),
    // Search titles fall back to the bundled ones (lib/content/services.ts) until set in Sanity.
    seo: {
      title: s.seo?.title ?? SERVICES.find((x) => x.slug === s.slug)?.seo?.title,
      description: s.seo?.description ?? SERVICES.find((x) => x.slug === s.slug)?.seo?.description,
    },
  };
}

export async function getGeneralFaqs(): Promise<Faq[]> {
  const data = await sanityFetch({ query: GENERAL_FAQS_QUERY, tags: ["faq"] });
  if (nonEmpty(data))
    return data.map((f) => ({ question: f.question ?? "", answer: paragraphs(f.answer as Block[]) }));
  return GENERAL_FAQS;
}

/* ------------------------------------------------------------------ proof */

export async function getStats(): Promise<Stat[]> {
  const s = await sanityFetch({ query: SETTINGS_QUERY, tags: ["siteSettings"] });
  const stats = (s?.headlineStats ?? []).flatMap((x) =>
    x.value && x.label ? [{ value: x.value, label: x.label }] : [],
  );
  if (stats.length) return stats;
  return isPreview ? demo.demoStats : [];
}

export async function getHeroHeadline(): Promise<string | null> {
  const s = await sanityFetch({ query: SETTINGS_QUERY, tags: ["siteSettings"] });
  return s?.heroHeadlines?.[0] ?? null;
}

export async function getShowreel(): Promise<string | null> {
  const s = await sanityFetch({ query: SETTINGS_QUERY, tags: ["siteSettings"] });
  return s?.showreel ?? null;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const data = await sanityFetch({ query: TESTIMONIALS_QUERY, tags: ["testimonial", "client"] });
  if (nonEmpty(data))
    return data.map((t) => ({
      quote: t.quote ?? "",
      name: t.name ?? "",
      title: t.title ?? "",
      company: t.company ?? "",
      photo: t.photo ? img(t.photo as SImg) : undefined,
    }));
  if (TESTIMONIALS.length) return TESTIMONIALS.map(stripProject);
  return isPreview ? demo.demoTestimonials : [];
}

export async function getClientLogos(): Promise<ClientLogo[]> {
  const data = await sanityFetch({ query: CLIENT_LOGOS_QUERY, tags: ["client"] });
  if (nonEmpty(data))
    return data.map((c) => ({
      name: c.name ?? "",
      logo: img(c.logo as SImg),
      website: c.website ?? undefined,
    }));
  return portfolioClients;
}

/* ------------------------------------------------------------------ studio + insights */

export async function getTeam(): Promise<TeamMember[]> {
  const data = await sanityFetch({ query: TEAM_QUERY, tags: ["teamMember"] });
  if (nonEmpty(data))
    return data.map((m) => ({
      name: m.name ?? "",
      slug: m.slug ?? "",
      role: m.role ?? "",
      bio: m.bio ?? undefined,
      linkedin: m.linkedin ?? undefined,
      photo: m.photo?.asset ? img(m.photo as SImg) : undefined,
      candid: m.candid?.asset ? img(m.candid as SImg) : undefined,
    }));
  // The real team, safe in production.
  return TEAM;
}

export async function getArticles(): Promise<ArticleCard[]> {
  const data = await sanityFetch({ query: ARTICLES_QUERY, tags: ["article"] });
  if (nonEmpty(data))
    return data.map((a) => ({
      slug: a.slug ?? "",
      title: a.title ?? "",
      category: (a.category as ArticleCard["category"]) ?? "article",
      excerpt: a.excerpt ?? "",
      publishedAt: a.publishedAt ?? "",
      author: { name: a.author?.name ?? "", role: a.author?.role ?? undefined },
      cover: a.cover?.asset
        ? img(a.cover as SImg)
        : { alt: "", art: { seed: a.slug ?? "article", tone: "graphite" } },
      readingMinutes: Math.max(1, a.readingMinutes ?? 1),
    }));
  return isPreview ? demo.demoArticles : [];
}

export async function getArticleSlugs(): Promise<string[]> {
  const data = await sanityFetch({ query: ARTICLE_SLUGS_QUERY, tags: ["article"] });
  if (nonEmpty(data)) return data.filter(Boolean) as string[];
  return isPreview ? demo.demoArticles.map((a) => a.slug) : [];
}

export async function getArticle(slug: string): Promise<Article | null> {
  const a = await sanityFetch({
    query: ARTICLE_QUERY,
    params: { slug },
    tags: ["article", `article:${slug}`],
  });
  if (!a) return isPreview ? demo.demoArticle(slug) : null;
  return {
    slug: a.slug ?? slug,
    title: a.title ?? "",
    category: (a.category as ArticleCard["category"]) ?? "article",
    excerpt: a.excerpt ?? "",
    publishedAt: a.publishedAt ?? "",
    author: { name: a.author?.name ?? "", role: a.author?.role ?? undefined },
    cover: a.cover?.asset ? img(a.cover as SImg) : { alt: "", art: { seed: slug, tone: "graphite" } },
    readingMinutes: Math.max(1, a.readingMinutes ?? 1),
    body: articleBlocks(a.body as Block[]),
    tldr: a.tldr ?? undefined,
    relatedServices: (a.relatedServices ?? []).map((s) => ({
      label: s.title ?? "",
      href: `/services/${s.slug}`,
    })),
    seo: { title: a.seo?.title ?? undefined, description: a.seo?.description ?? undefined },
  };
}

/* ------------------------------------------------------------------ Beazify */

export async function getBeazifyProducts(): Promise<BeazifyProduct[]> {
  const data = await sanityFetch({ query: BEAZIFY_PRODUCTS_QUERY, tags: ["beazifyProduct"] });
  if (nonEmpty(data))
    return data.map((p) => ({
      name: p.name ?? "",
      slug: p.slug ?? "",
      short: p.short ?? undefined,
      category: p.category ?? undefined,
      startingPrice: p.startingPrice ?? undefined,
      baseQty: p.baseQty ?? undefined,
      unit: p.unit ?? undefined,
      turnaround: p.turnaround ?? undefined,
      featured: Boolean(p.featured),
      image: p.image?.asset ? img(p.image as SImg) : BEAZIFY_IMAGE[p.slug ?? ""],
    }));
  // Real catalog data, safe in production.
  return BEAZIFY_CATALOG.map((p) => ({ ...p, image: p.image ?? BEAZIFY_IMAGE[p.slug] }));
}

export { DISCIPLINE_LABEL, INDUSTRY_LABEL, formatNaira, formatUsd } from "./labels";

/* ------------------------------------------------------------------ studio + careers */

export type StudioContent = {
  intro: string[];
  vision?: string;
  mission?: string;
  values: { title: string; body: string }[];
  recognition: { title: string; source?: string; year?: number; url?: string }[];
};

export async function getStudio(): Promise<StudioContent> {
  const s = await sanityFetch({ query: SETTINGS_QUERY, tags: ["siteSettings"] });
  const intro = (s?.studioIntro ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const values = (s?.values ?? []).flatMap((v) =>
    v.title && v.body ? [{ title: v.title, body: v.body }] : [],
  );
  const recognition = (s?.recognition ?? []).flatMap((r) =>
    r.title
      ? [
          {
            title: r.title,
            source: r.source ?? undefined,
            year: r.year ?? undefined,
            url: r.url ?? undefined,
          },
        ]
      : [],
  );
  if (intro.length || values.length || recognition.length) return { intro, values, recognition };
  return STUDIO;
}

export type Role = {
  title: string;
  slug: string;
  employmentType?: string;
  location?: string;
  summary: string;
  applyUrl?: string;
  postedAt?: string;
};

export async function getRoles(): Promise<Role[]> {
  const data = await sanityFetch({ query: ROLES_QUERY, tags: ["jobRole"] });
  if (nonEmpty(data))
    return data.map((r) => ({
      title: r.title ?? "",
      slug: r.slug ?? "",
      employmentType: r.employmentType ?? undefined,
      location: r.location ?? undefined,
      summary: r.summary ?? "",
      applyUrl: r.applyUrl ?? undefined,
      postedAt: r.postedAt ?? undefined,
    }));
  return isPreview ? demo.demoRoles : [];
}
