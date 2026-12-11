/**
 * Builds sanity/seed/seed.ndjson.
 *   node scripts/build-seed.mjs [path/to/beazify/data/catalog.json]
 * Import (first time, never overwrites edited docs):
 *   npx sanity dataset import sanity/seed/seed.ndjson production --missing
 *
 * Real facts are seeded as live content. Anything unconfirmed is a placeholder
 * (placeholder: true) with a note, and is filtered out of every public query.
 */
import fs from "node:fs";
import path from "node:path";

const catalogPath = process.argv[2] ?? path.resolve("../beazify/data/catalog.json");
let k = 0;
const key = () => `k${(k++).toString(36)}`;
const text = (...paras) =>
  paras.map((t) => ({
    _type: "block",
    _key: key(),
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: key(), text: t, marks: [] }],
  }));
const slug = (current) => ({ _type: "slug", current });
const ref = (_ref) => ({ _type: "reference", _ref, _key: key() });
const todo = (note) => ({ placeholder: true, placeholderNote: note });

const docs = [];

// ---------------------------------------------------------------- settings (real)
docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  title: "Beazyn",
  legalName: "Beazyn Agencies Limited",
  tagline:
    "A brand and technology studio from Lagos, working with ambitious teams across Africa, the US and Europe.",
  description:
    "Beazyn is a brand and technology studio in Lagos. We design brands, build products and make them real, with print and merchandise through Beazify.",
  email: "info@beazyn.com",
  phones: [
    { _key: key(), display: "+234 704 444 8894", e164: "+2347044448894" },
    { _key: key(), display: "+234 707 300 0029", e164: "+2347073000029" },
  ],
  address: { street: "Emina Crescent, Toyin Street", locality: "Ikeja", region: "Lagos", country: "Nigeria" },
  socials: [
    { _key: key(), platform: "instagram", url: "https://www.instagram.com/beazyn" },
    { _key: key(), platform: "x", url: "https://x.com/beazyn2" },
    { _key: key(), platform: "facebook", url: "https://www.facebook.com/beazyn" },
  ],
  heroHeadlines: [
    "Brands built for the screen and the street.",
    "We design brands, build products and make them real.",
    "Strategy. Design. Technology. Things you can hold.",
  ],
  headlineStats: [],
  beazifyUrl: "https://beazify.com",
  beazifyOneLiner:
    "Beazify is the print-on-demand platform for branding, print, banners, flyers, merchandise and corporate gifting, from the team behind Beazyn.",
});

// ---------------------------------------------------------------- services (drafted, needs approval)
const steps = (d1, d2, d3, d4) => [
  { _key: key(), title: "Discover", body: d1 },
  { _key: key(), title: "Define", body: d2 },
  { _key: key(), title: "Design & Build", body: d3 },
  { _key: key(), title: "Launch & Grow", body: d4 },
];
const serviceNote =
  "Drafted from the brief and the old site. Review the promise and deliverables, then add the typical timeline and the published 'Engagements from' price.";
const services = [
  {
    slug: "brand",
    title: "Brand strategy & identity",
    promise: "Know who you are, then look like it everywhere.",
    deliverables: [
      "Brand strategy and positioning",
      "Naming and verbal identity",
      "Logo and visual identity system",
      "Brand guidelines",
      "Launch assets",
    ],
    steps: steps(
      "Interviews, market and competitor review.",
      "Positioning, audience and the one idea.",
      "Identity system, tested on real touchpoints.",
      "Guidelines, assets and rollout support.",
    ),
  },
  {
    slug: "digital",
    title: "Web, app & product",
    promise: "Websites and apps, designed and engineered under one roof.",
    deliverables: [
      "Product strategy and UX research",
      "UI design and design systems",
      "Marketing websites and CMS",
      "iOS and Android apps",
      "E-commerce",
    ],
    steps: steps(
      "Goals, users and technical audit.",
      "Scope, flows and architecture.",
      "Design and engineering in weekly sprints.",
      "Launch, analytics and iteration.",
    ),
  },
  {
    slug: "ai",
    title: "AI products & automation",
    promise: "Put AI to work on your own content, customers and operations.",
    deliverables: [
      "AI assistants trained on your content",
      "Workflow automation",
      "AI product prototypes",
      "Search and content tools",
      "Guardrails and evaluation",
    ],
    steps: steps(
      "Find the jobs worth automating.",
      "Data, risks and success measures.",
      "Prototype, evaluate, then build.",
      "Ship, monitor and improve.",
    ),
  },
  {
    slug: "growth",
    title: "Campaigns & growth",
    promise: "Campaigns people notice, and numbers that move.",
    deliverables: [
      "Campaign concepts",
      "Social content and production",
      "Performance marketing",
      "Copywriting and corporate content",
      "Analytics and reporting",
    ],
    steps: steps(
      "Audience, channels and baseline numbers.",
      "The idea and the plan.",
      "Content, creative and media.",
      "Run, measure and optimize.",
    ),
  },
  {
    slug: "make",
    title: "Print & merchandise",
    promise: "From approved design to finished product, made by Beazify.",
    deliverables: [
      "Business cards and stationery",
      "Flyers and brochures",
      "Banners, roll-ups and signage",
      "Branded apparel and merchandise",
      "Corporate gift boxes",
      "Packaging",
    ],
    beazify: true,
    steps: steps(
      "What you need, how many, and by when.",
      "Artwork, proofs and specs.",
      "Produced by Beazify.",
      "Delivered across Nigeria.",
    ),
  },
];
services.forEach((s, i) =>
  docs.push({
    _id: `service-${s.slug}`,
    _type: "service",
    ...todo(serviceNote),
    title: s.title,
    slug: slug(s.slug),
    order: i + 1,
    promise: s.promise,
    deliverables: s.deliverables,
    processSteps: s.steps,
    poweredByBeazify: Boolean(s.beazify),
  }),
);

// ---------------------------------------------------------------- FAQs (questions only)
const faqs = {
  brand: ["How long does a brand identity take?", "What do you need from us to start?"],
  digital: ["Which platforms do you build on?", "Can you work with our in-house developers?"],
  ai: ["Is our data safe when we use AI?", "What does an AI project cost to run each month?"],
  growth: ["Do you manage the ad budget?", "How do you report results?"],
  make: ["Can you print artwork we already have?", "What are the minimum order quantities?"],
};
for (const [svc, qs] of Object.entries(faqs))
  qs.forEach((q, i) =>
    docs.push({
      _id: `faq-${svc}-${i + 1}`,
      _type: "faq",
      ...todo("Write the answer (2–4 sentences, real numbers where possible)."),
      question: q,
      answer: text("Answer needed."),
      service: { _type: "reference", _ref: `service-${svc}` },
      order: i + 1,
    }),
  );

// ---------------------------------------------------------------- people
docs.push({
  _id: "team-samson",
  _type: "teamMember",
  ...todo(
    "Full name, role, 40-word bio, portrait + candid photo (same backdrop and lighting as the team), LinkedIn URL.",
  ),
  name: "Samson",
  slug: slug("samson"),
  role: "Role needed",
  order: 1,
});

docs.push(
  {
    _id: "client-beazify",
    _type: "client",
    name: "Beazify",
    website: "https://beazify.com",
    industry: "retail",
    logoPermission: true,
    showInMarquee: false,
  },
  {
    _id: "client-vintagehomesforall",
    _type: "client",
    ...todo(
      "Confirm the exact client name, upload the logo (SVG), and confirm written permission to show it.",
    ),
    name: "Vintagehomesforall",
    industry: "real-estate",
    logoPermission: false,
  },
  {
    _id: "client-3",
    _type: "client",
    ...todo("Add your strongest client project: name, logo, website, industry and logo permission."),
    name: "Client name needed",
    logoPermission: false,
  },
);

docs.push({
  _id: "testimonial-1",
  _type: "testimonial",
  ...todo("Real quote, name, job title, company and photo, approved in writing by the client."),
  quote: "Quote needed.",
  name: "Name needed",
  title: "Job title needed",
  company: { _type: "reference", _ref: "client-vintagehomesforall" },
  approved: false,
});

// ---------------------------------------------------------------- case studies
const caseNote =
  "Needs: outcome headline, year, hero image or video, one-line snapshot (challenge / what we did / result), 80–150 word challenge, process images, solution blocks, 3–4 real results, an approved testimonial and credits.";
[
  {
    id: "beazify",
    client: "client-beazify",
    title: "Beazify case study: headline needed",
    d: ["brand", "web", "merch"],
    industry: "retail",
    svc: ["brand", "digital", "make"],
  },
  {
    id: "vintagehomesforall",
    client: "client-vintagehomesforall",
    title: "Vintagehomesforall case study: headline needed",
    d: ["web"],
    industry: "real-estate",
    svc: ["digital"],
  },
  {
    id: "client-3",
    client: "client-3",
    title: "Third case study: headline needed",
    d: ["brand"],
    industry: "technology",
    svc: ["brand"],
  },
].forEach((c, i) =>
  docs.push({
    _id: `caseStudy-${c.id}`,
    _type: "caseStudy",
    ...todo(caseNote),
    title: c.title,
    slug: slug(c.id),
    client: { _type: "reference", _ref: c.client },
    disciplines: c.d,
    industry: c.industry,
    services: c.svc.map((s) => ref(`service-${s}`)),
    featured: true,
    orderRank: (i + 1) * 10,
  }),
);

// ---------------------------------------------------------------- insights (titles from the brief)
[
  [
    "designing-for-african-mobile-users",
    "Designing for African mobile users: what US brands get wrong",
    "article",
  ],
  ["ai-brand-sprint", "How we used AI to cut brand sprint time", "article"],
  ["lagos-fashion-economy", "The Lagos fashion economy: notes from building Beazify", "market-notes"],
].forEach(([s, title, category]) =>
  docs.push({
    _id: `article-${s}`,
    _type: "article",
    ...todo("Write the piece (800–1,500 words), excerpt, cover image with alt text, and publish date."),
    title,
    slug: slug(s),
    category,
    excerpt: "Excerpt needed.",
    author: { _type: "reference", _ref: "team-samson" },
  }),
);

// ---------------------------------------------------------------- Beazify products (real, from the Beazify catalog)
const CATEGORY = {
  cards: "cards",
  stickers: "stickers",
  apparel: "apparel",
  marketing: "marketing",
  signage: "signage",
  packaging: "packaging",
};
if (fs.existsSync(catalogPath)) {
  const { products } = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  products
    .filter((p) => p.active !== false)
    .forEach((p, i) =>
      docs.push({
        _id: `beazifyProduct-${p.slug}`,
        _type: "beazifyProduct",
        name: p.name,
        slug: slug(p.slug),
        short: p.short,
        category: CATEGORY[p.category] ?? "marketing",
        startingPrice: p.basePrice,
        baseQty: p.baseQty,
        unit: p.unit,
        turnaround: p.turnaround,
        featured: Boolean(p.popular),
        order: i + 1,
      }),
    );
} else {
  console.warn(`No Beazify catalog at ${catalogPath}; products skipped.`);
}

fs.mkdirSync("sanity/seed", { recursive: true });
fs.writeFileSync("sanity/seed/seed.ndjson", docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
const counts = docs.reduce((a, d) => ((a[d._type] = (a[d._type] ?? 0) + 1), a), {});
const placeholders = docs.filter((d) => d.placeholder).length;
console.log(`Wrote ${docs.length} documents (${placeholders} placeholders):`, counts);
