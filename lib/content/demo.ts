/**
 * DESIGN-PREVIEW CONTENT. Fictional people, quotes, numbers and articles used to design
 * and review templates before real content exists. (Projects and clients are real and live in
 * lib/content/portfolio.ts.) Only served when
 * NEXT_PUBLIC_DEMO_CONTENT=1 (never in production builds without it), and every page
 * shows a "Design preview · sample content" badge while it's on.
 */
import coverAiSprint from "@/assets/insights/ai-sprint.webp";
import coverFashion from "@/assets/insights/fashion.webp";
import coverMobile from "@/assets/insights/mobile.webp";
import coverRaise from "@/assets/insights/raise.webp";
import type { Article, ArticleCard, Stat, TeamMember, Testimonial } from "./types";

// Article covers are AI-generated editorial photos (OpenAI gpt-image-2, 2026-12-11), like the
// articles themselves placeholders until real ones are written.

export const DEMO = process.env.NEXT_PUBLIC_DEMO_CONTENT === "1";

// ------------------------------------------------------------------ proof
export const demoStats: Stat[] = [
  { value: "120+", label: "projects delivered" },
  { value: "9", label: "countries served" },
  { value: "8", label: "years in Lagos" },
];

export const demoTestimonials: Testimonial[] = [
  {
    quote:
      "They designed the store, shot the products and printed our packaging. One team, one deadline, and they hit it.",
    name: "Bisi Adeyemi",
    title: "Founder",
    company: "Oja Market",
  },
  {
    quote:
      "The assistant is careful in exactly the ways a clinic needs. Our nurses trust it, which is the whole game.",
    name: "Dr. Kunle Martins",
    title: "Medical Director",
    company: "Nimbus Health",
  },
];

// ------------------------------------------------------------------ team
export const demoTeam: TeamMember[] = [
  {
    name: "Samson",
    slug: "samson",
    role: "Founder & creative director",
    bio: "Samson founded Beazyn to give African companies the craft of a top global studio, then built Beazify so the brands we design can be printed, worn and gifted.",
  },
  {
    name: "Tolu Bankole",
    slug: "tolu-bankole",
    role: "Design lead",
    bio: "Tolu leads identity and product design, and runs the studio's weekly critique.",
  },
  {
    name: "Ifeanyi Obi",
    slug: "ifeanyi-obi",
    role: "Engineering lead",
    bio: "Ifeanyi builds the websites, apps and AI products, and keeps them fast on real Nigerian networks.",
  },
  {
    name: "Zainab Musa",
    slug: "zainab-musa",
    role: "Producer",
    bio: "Zainab keeps every project on time, on budget and in conversation with the client.",
  },
];

// ------------------------------------------------------------------ insights
const body = (...paras: string[]) => paras.map((text) => ({ type: "p" as const, text }));

const articles: Article[] = [
  {
    slug: "designing-for-african-mobile-users",
    title: "Designing for African mobile users: what US brands get wrong",
    category: "article",
    excerpt:
      "Data costs, shared phones and patchy networks change what good UX means. Five patterns we use on every launch.",
    publishedAt: "2026-11-18T09:00:00Z",
    author: { name: "Tolu Bankole", role: "Design lead" },
    cover: { src: coverMobile, fit: "cover", alt: "A woman on a Lagos bus using a simple mobile app" },
    readingMinutes: 6,
    relatedServices: [{ label: "Web, app & product", href: "/services/digital" }],
    body: [
      ...body(
        "Most product teams test on a fast phone over office Wi-Fi. Most of their African customers will meet the product on a mid-range Android, on prepaid data, in bright sunlight.",
      ),
      { type: "h2", text: "Weight is a feature", id: "weight-is-a-feature" },
      ...body(
        "Every megabyte is a cost the customer pays directly. We budget pages like we budget money: under 200KB of JavaScript, images sized for the screen, video only when someone asks for it.",
      ),
      { type: "h2", text: "Design for the second user", id: "design-for-the-second-user" },
      ...body(
        "Phones are often shared. Sign-in flows that assume one person per device leak data and lose trust.",
      ),
      { type: "quote", text: "If it works on a ₦90,000 phone in Ajegunle, it works everywhere." },
      { type: "h2", text: "Five patterns we use", id: "five-patterns" },
      {
        type: "list",
        ordered: true,
        items: [
          "Offline-first forms that save as you type",
          "WhatsApp as a first-class channel",
          "Prices shown in naira first",
          "Large, thumb-zone actions",
          "Plain language over clever copy",
        ],
      },
    ],
  },
  {
    slug: "ai-brand-sprint",
    title: "How we used AI to cut brand sprint time",
    category: "article",
    excerpt: "AI didn't design the identity. It cleared the busywork so the designers could.",
    publishedAt: "2026-10-02T09:00:00Z",
    author: { name: "Samson", role: "Founder" },
    cover: {
      src: coverAiSprint,
      fit: "cover",
      alt: "Designers laying out logo sketches and colour swatches on a studio table",
    },
    readingMinutes: 5,
    relatedServices: [{ label: "AI products & automation", href: "/services/ai" }],
    body: [
      { type: "h2", text: "Where the time went", id: "where-the-time-went" },
      ...body("Research synthesis and asset production ate a third of every sprint."),
    ],
  },
  {
    slug: "lagos-fashion-economy",
    title: "The Lagos fashion economy: notes from building Beazify",
    category: "market-notes",
    excerpt: "What we learned about print, minimums and speed from a year of making things for Lagos brands.",
    publishedAt: "2026-08-21T09:00:00Z",
    author: { name: "Zainab Musa", role: "Producer" },
    cover: {
      src: coverFashion,
      fit: "cover",
      alt: "Printed T-shirts and Ankara fabric in a Lagos garment workshop",
    },
    readingMinutes: 7,
    relatedServices: [{ label: "Print & merchandise", href: "/services/make" }],
    body: [
      { type: "h2", text: "Minimums kill momentum", id: "minimums" },
      ...body("Young brands can't buy 500 shirts to test one design."),
    ],
  },
  {
    slug: "brand-before-raise",
    title: "Why we tell founders to fix the brand before the raise",
    category: "report",
    excerpt: "A look at 40 African seed decks and what the funded ones had in common.",
    publishedAt: "2026-07-09T09:00:00Z",
    author: { name: "Samson", role: "Founder" },
    cover: {
      src: coverRaise,
      fit: "cover",
      alt: "A founder marking up printed pitch deck pages beside a brand guidelines book",
    },
    readingMinutes: 8,
    relatedServices: [{ label: "Brand strategy & identity", href: "/services/brand" }],
    body: body("Investors see hundreds of decks."),
  },
];

export const demoArticles: ArticleCard[] = articles.map((a) => ({
  slug: a.slug,
  title: a.title,
  category: a.category,
  excerpt: a.excerpt,
  publishedAt: a.publishedAt,
  author: a.author,
  cover: a.cover,
  readingMinutes: a.readingMinutes,
}));
export const demoArticle = (slug: string) => articles.find((a) => a.slug === slug) ?? null;

// ------------------------------------------------------------------ studio
export const demoRoles = [
  {
    title: "Senior product designer",
    slug: "senior-product-designer",
    employmentType: "Full-time",
    location: "Lagos or remote (WAT ±3)",
    summary: "Lead product design on web, app and AI projects for clients in Africa, the US and Europe.",
  },
  {
    title: "Creative technologist",
    slug: "creative-technologist",
    employmentType: "Contract",
    location: "Remote",
    summary: "Prototype motion, WebGL and AI interactions that make our clients' products feel alive.",
  },
];
