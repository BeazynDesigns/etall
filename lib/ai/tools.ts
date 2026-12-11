import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { getBeazifyProducts, getService, getWork } from "@/lib/content";
import { formatNaira, formatUsd, INDUSTRY_LABEL } from "@/lib/content/labels";
import { beazifyLink, getSettings } from "@/lib/content/settings";
import { BUDGETS } from "@/lib/leads";
import { type Brief, briefSchema, type Card, SERVICE_ENUM } from "./protocol";
import { asDocuments, retrieve } from "./retrieval";

type Tool = Anthropic.Beta.BetaTool;
export type ToolContext = {
  emit: (e: { t: "card"; card: Card } | { t: "brief"; patch: Partial<Brief> }) => void;
  sources: Map<string, string>;
  state: { complete?: boolean };
};
type Exec = (input: unknown, ctx: ToolContext) => Promise<string>;

const str = (description: string) => ({ type: "string", description });

/* ---------------- definitions (JSON Schema for the API) + zod (validation before running) ---------------- */

const defs: Record<string, { tool: Tool; schema: z.ZodType; run: Exec }> = {};

function define<S extends z.ZodType>(
  name: string,
  description: string,
  properties: Record<string, unknown>,
  required: string[],
  schema: S,
  run: (input: z.infer<S>, ctx: ToolContext) => Promise<string>,
) {
  defs[name] = {
    tool: {
      name,
      description,
      eager_input_streaming: true,
      input_schema: { type: "object", properties, required, additionalProperties: false },
    } as Tool,
    schema,
    run: (input, ctx) => run(input as z.infer<S>, ctx),
  };
}

define(
  "search_content",
  "Search Beazyn's own website content (services, prices, timelines, case studies, FAQs, insights, contact details, Beazify products). Call before answering any factual question.",
  { query: str("What to look up, in a few words") },
  ["query"],
  z.object({ query: z.string().min(1).max(200) }),
  async ({ query }, ctx) => {
    const docs = await retrieve(query, 5);
    docs.forEach((d) => ctx.sources.set(d.url, d.title));
    return asDocuments(docs);
  },
);

define(
  "show_case_studies",
  "Show case study cards to the visitor. Use when work examples would help. Filters are optional.",
  {
    industry: { type: "string", enum: Object.keys(INDUSTRY_LABEL), description: "Optional industry filter" },
    discipline: {
      type: "string",
      enum: ["brand", "web", "app", "ai", "campaign", "merch"],
      description: "Optional discipline filter",
    },
    limit: { type: "integer", minimum: 1, maximum: 4 },
  },
  [],
  z.object({
    industry: z.string().optional(),
    discipline: z.string().optional(),
    limit: z.number().int().min(1).max(4).optional(),
  }),
  async ({ industry, discipline, limit = 3 }, ctx) => {
    const all = await getWork();
    let items = all.filter(
      (w) => (!industry || w.industry === industry) && (!discipline || w.disciplines.includes(discipline)),
    );
    const exact = items.length > 0;
    if (!exact) items = all;
    items = items.slice(0, limit);
    if (!items.length) return "No published case studies yet. Offer a call to walk through recent work.";
    ctx.emit({
      t: "card",
      card: {
        kind: "work",
        items: items.map((w) => ({
          slug: w.slug,
          title: w.title,
          client: w.client,
          result: w.headlineResult ? `${w.headlineResult.value} ${w.headlineResult.label}` : undefined,
        })),
      },
    });
    items.forEach((w) => ctx.sources.set(`/work/${w.slug}`, `${w.client} case study`));
    return `${exact ? "Showing" : "No exact match for that filter; showing other"} work: ${items.map((w) => `${w.client} (${w.title})`).join("; ")}.`;
  },
);

define(
  "show_service",
  "Show a service card (promise, typical timeline, published starting price).",
  { slug: { type: "string", enum: [...SERVICE_ENUM] } },
  ["slug"],
  z.object({ slug: z.enum(SERVICE_ENUM) }),
  async ({ slug }, ctx) => {
    const s = await getService(slug);
    if (!s) return "That service page isn't published yet.";
    ctx.emit({
      t: "card",
      card: {
        kind: "service",
        slug,
        title: s.title,
        promise: s.promise,
        timeline: s.timeline,
        price: s.startingPrice ? `Engagements from ${formatUsd(s.startingPrice)}` : undefined,
      },
    });
    ctx.sources.set(`/services/${slug}`, s.title);
    return `${s.title}: ${s.promise}. Timeline ${s.timeline ?? "varies"}. ${s.startingPrice ? `From ${formatUsd(s.startingPrice)}.` : "No published price."}`;
  },
);

define(
  "book_call",
  "Show the visitor how to book a call or reach a person. Use when they want to talk to someone.",
  {},
  [],
  z.object({}),
  async (_i, ctx) => {
    const s = await getSettings();
    ctx.emit({ t: "card", card: { kind: "book", calLink: s.calLink, email: s.email } });
    return `Booking card shown. Email: ${s.email}.`;
  },
);

define(
  "estimate_timeline",
  "Show a rough timeline using only the published typical timelines of the given services.",
  {
    services: { type: "array", items: { type: "string", enum: [...SERVICE_ENUM] }, minItems: 1, maxItems: 5 },
  },
  ["services"],
  z.object({ services: z.array(z.enum(SERVICE_ENUM)).min(1).max(5) }),
  async ({ services }, ctx) => {
    const details = (await Promise.all(services.map((s) => getService(s)))).filter(Boolean);
    const steps = details.map((d) => ({ title: d!.title, duration: d!.timeline ?? "Scoped on a call" }));
    if (!steps.length) return "No published timelines yet; a strategist will scope it.";
    ctx.emit({
      t: "card",
      card: { kind: "timeline", steps, total: "Final timeline confirmed by a strategist" },
    });
    return `Published timelines: ${steps.map((s) => `${s.title} ${s.duration}`).join("; ")}. Some work runs in parallel.`;
  },
);

define(
  "beazify_quote",
  "Look up Beazify catalog prices for physical products (print, merch, gifting) and show an indicative quote card.",
  {
    items: {
      type: "array",
      minItems: 1,
      maxItems: 6,
      items: {
        type: "object",
        properties: {
          product: str("Product name, e.g. tees, flyers, roll-up banner, mugs"),
          quantity: { type: "integer", minimum: 1 },
        },
        required: ["product"],
        additionalProperties: false,
      },
    },
  },
  ["items"],
  z.object({
    items: z
      .array(z.object({ product: z.string().min(2).max(80), quantity: z.number().int().min(1).optional() }))
      .min(1)
      .max(6),
  }),
  async ({ items }, ctx) => {
    const [catalog, s] = await Promise.all([getBeazifyProducts(), getSettings()]);
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "");
    const found = items.flatMap(({ product, quantity }) => {
      const p = catalog.find(
        (c) =>
          norm(c.name).includes(norm(product).replace(/s$/, "")) ||
          norm(product).includes(norm(c.slug).replace(/s$/, "")),
      );
      return p ? [{ p, quantity }] : [];
    });
    if (!found.length) return "No matching catalog items. Suggest a gifting or print quote from the team.";
    ctx.emit({
      t: "card",
      card: {
        kind: "quote",
        items: found.map(({ p }) => ({
          name: p.name,
          from: p.startingPrice ? formatNaira(p.startingPrice) : "Quote",
          per: `${p.baseQty ?? 1} ${p.unit ?? ""}`.trim(),
          url: beazifyLink(s.beazify.url, `/products/${p.slug}`, s.beazify.referralCode, "signal-quote"),
        })),
        note: "Catalog starting prices before delivery. Live pricing for your quantities is on Beazify.",
      },
    });
    ctx.sources.set("/make", "Make, with Beazify");
    return found
      .map(
        ({ p, quantity }) =>
          `${p.name}: from ${p.startingPrice ? formatNaira(p.startingPrice) : "quote"} per ${p.baseQty} ${p.unit}${quantity ? ` (asked for ${quantity})` : ""}, ${p.turnaround ?? ""}`,
      )
      .join("; ");
  },
);

const briefProps = {
  company: str("Company or project name"),
  stage: {
    type: "string",
    enum: ["Idea", "Pre-seed / seed", "Series A+", "Established business", "Enterprise / public sector"],
  },
  goals: str("What changes for them if this works"),
  audience: str("Who it's for"),
  services: { type: "array", items: { type: "string", enum: [...SERVICE_ENUM] } },
  timeline: { type: "string", enum: ["ASAP", "1–3 months", "3–6 months", "Just exploring"] },
  budget: {
    type: "string",
    enum: [...BUDGETS],
  },
  references: str("Brands, sites or work they like"),
  physicalProducts: str("Physical items needed (print, merch, packaging, gifts)"),
  giftQuantity: str("Number of gifts"),
  giftBudgetPerItem: str("Budget per gift"),
  deliveryDate: str("When physical items are needed"),
  summary: str("Suggested scope in 2-3 sentences (only at the end)"),
  roughTimeline: str("Rough timeline from published service timelines (only at the end)"),
};

define(
  "update_brief",
  "Record what you've learned into the visitor's project brief. Send only the fields you have new information for.",
  briefProps,
  [],
  briefSchema,
  async (patch, ctx) => {
    ctx.emit({ t: "brief", patch });
    return `Recorded: ${Object.keys(patch).join(", ") || "nothing"}.`;
  },
);

define(
  "finish_brief",
  "Mark the brief as ready once you've asked enough questions and recorded summary and rough timeline.",
  {},
  [],
  z.object({}),
  async (_i, ctx) => {
    ctx.state.complete = true;
    return "Brief marked ready. Tell the visitor they can edit it, send it, book a call or email it to themselves.";
  },
);

export const CONCIERGE_TOOLS = [
  "search_content",
  "show_case_studies",
  "show_service",
  "book_call",
  "estimate_timeline",
  "beazify_quote",
];
export const BRIEF_TOOLS = [...CONCIERGE_TOOLS, "update_brief", "finish_brief"];

export const toolDefs = (names: string[]) => names.map((n) => defs[n].tool);

/** Validate model-supplied input with zod, then run. Invalid input goes back as an error result. */
export async function runTool(
  name: string,
  input: unknown,
  ctx: ToolContext,
): Promise<{ content: string; isError: boolean }> {
  const def = defs[name];
  if (!def) return { content: `Unknown tool ${name}`, isError: true };
  const parsed = def.schema.safeParse(input);
  if (!parsed.success)
    return {
      content: JSON.stringify({
        INVALID_INPUT: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      }),
      isError: true,
    };
  try {
    return { content: await def.run(parsed.data, ctx), isError: false };
  } catch (e) {
    console.error(`Tool ${name} failed`, e);
    return { content: "The tool failed. Apologise briefly and offer the contact details.", isError: true };
  }
}
