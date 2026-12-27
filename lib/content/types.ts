import type { StaticImageData } from "next/image";
import type { ComponentProps } from "react";
import type { Image as SanityImage } from "next-sanity/image";

/**
 * View models the pages render. Filled from Sanity (lib/content/index.ts) or, in
 * design-preview mode only, from lib/content/demo.ts. Components never see raw GROQ.
 */

export type ImageSource = NonNullable<ComponentProps<typeof SanityImage>["src"]>;

/** Generated artwork used when no photo exists yet (preview, or posters before media lands). */
export type Tone = "signal" | "violet" | "amber" | "paper" | "graphite" | "beazify";
export type Art = { seed: string; tone: Tone; motif?: "rings" | "bars" | "grid" | "wave" | "orbit" };

/**
 * An image from Sanity (`source`), a file bundled with the site (`src`, the real portfolio in
 * lib/content/portfolio.ts), or generated artwork (`art`). Bundled cutouts use `fit: "contain"`
 * and sit on a studio backdrop so they read the same at any frame ratio.
 */
export type Img = {
  source?: ImageSource;
  src?: StaticImageData;
  fit?: "cover" | "contain";
  backdrop?: "light" | "dark" | "none";
  /** A photographed backdrop that fills the frame behind a transparent `src` (contain only). */
  scene?: StaticImageData;
  alt: string;
  lqip?: string;
  art?: Art;
};
/** `video` is a local MP4 under /public, for clips that are not on Mux. `audio`: the clip has a
    soundtrack worth hearing, so it gets a sound toggle (it still starts muted). */
export type Media = { image: Img; muxPlaybackId?: string; video?: string; hasSpeech?: boolean; audio?: boolean };
export type Stat = { value: string; label: string };
export type Link = { label: string; href: string };

export type WorkCard = {
  slug: string;
  title: string;
  client: string;
  year?: number;
  disciplines: string[];
  industry?: string;
  media: Media;
  headlineResult?: Stat;
};

export type SolutionBlock =
  | { _type: "imageBlock"; _key: string; image: Img; width: "full" | "wide" | "inset" }
  | { _type: "imagePair"; _key: string; left: Img; right: Img }
  | { _type: "videoBlock"; _key: string; media: Media; caption?: string }
  | {
      _type: "deviceMockup";
      _key: string;
      device: "phone" | "laptop" | "tablet";
      screens: Img[];
      caption?: string;
    }
  | { _type: "beforeAfter"; _key: string; before: Img; after: Img; caption?: string }
  | { _type: "quoteBlock"; _key: string; quote: string; attribution?: string }
  | { _type: "textBlock"; _key: string; heading?: string; body: string[] };

export type Testimonial = { quote: string; name: string; title: string; company: string; photo?: Img };

export type CaseStudy = WorkCard & {
  clientWebsite?: string;
  services: Link[];
  snapshot?: { challenge: string; whatWeDid: string; result: string };
  challenge: string[];
  process: Img[];
  solution: SolutionBlock[];
  results: Stat[];
  testimonial?: Testimonial;
  credits: { name: string; role: string; slug?: string }[];
  beazify?: { summary?: string; gallery: Img[]; products: { name: string; slug: string; short?: string }[] };
  tldr?: string;
  seo?: { title?: string; description?: string };
  next?: WorkCard;
};

export type ServiceSlug = "brand" | "digital" | "ai" | "growth" | "make";

export type Service = {
  slug: ServiceSlug;
  title: string;
  promise: string;
  deliverables: string[];
  timeline?: string;
  startingPrice?: number;
  poweredByBeazify: boolean;
};

export type Faq = { question: string; answer: string[] };

export type ServiceDetail = Service & {
  problem: string[];
  processSteps: { title: string; body?: string }[];
  faqs: Faq[];
  work: WorkCard[];
  seo?: { title?: string; description?: string };
};

export type ClientLogo = { name: string; logo?: Img; website?: string };

export type TeamMember = {
  name: string;
  slug: string;
  role: string;
  bio?: string;
  linkedin?: string;
  photo?: Img;
  candid?: Img;
};

export type ArticleCard = {
  slug: string;
  title: string;
  category: "article" | "report" | "market-notes";
  excerpt: string;
  publishedAt: string;
  author: { name: string; role?: string };
  cover?: Img;
  readingMinutes: number;
};

/** Article body as simple blocks (Portable Text from Sanity is normalised to this). */
export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string; id: string }
  | { type: "h3"; text: string; id: string }
  | { type: "quote"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "figure"; image: Img; caption?: string };

export type Article = ArticleCard & {
  body: ArticleBlock[];
  tldr?: string;
  relatedServices: Link[];
  seo?: { title?: string; description?: string };
};

export type BeazifyProduct = {
  name: string;
  slug: string;
  short?: string;
  category?: string;
  startingPrice?: number;
  baseQty?: number;
  unit?: string;
  turnaround?: string;
  featured?: boolean;
  image?: Img;
};
