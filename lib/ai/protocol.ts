/** Client-safe types for the Signal stream (NDJSON, one event per line). */
import { z } from "zod";
import { BUDGETS, TIMELINES } from "@/lib/leads";

export type WorkItem = { slug: string; title: string; client: string; result?: string };
export type Card =
  | { kind: "work"; items: WorkItem[] }
  | { kind: "service"; slug: string; title: string; promise: string; timeline?: string; price?: string }
  | { kind: "book"; calLink?: string | null; email: string }
  | { kind: "quote"; items: { name: string; from: string; per: string; url: string }[]; note: string }
  | { kind: "timeline"; steps: { title: string; duration: string }[]; total?: string }
  | { kind: "sources"; items: { title: string; url: string }[] };

export type SignalEvent =
  | { t: "text"; d: string }
  | { t: "card"; card: Card }
  | { t: "brief"; patch: Partial<Brief> }
  | { t: "done"; refused?: boolean; complete?: boolean }
  | { t: "error"; message: string; fallback?: boolean };

export const SERVICE_ENUM = ["brand", "digital", "ai", "growth", "make"] as const;

/** Structured project brief (brief §6.2). Every field optional while the conversation fills it in. */
export const briefSchema = z.object({
  company: z.string().max(160).optional(),
  stage: z
    .enum(["Idea", "Pre-seed / seed", "Series A+", "Established business", "Enterprise / public sector"])
    .optional(),
  goals: z.string().max(800).optional(),
  audience: z.string().max(500).optional(),
  services: z.array(z.enum(SERVICE_ENUM)).max(5).optional(),
  timeline: z.enum(TIMELINES).optional(),
  budget: z.enum(BUDGETS).optional(),
  references: z.string().max(500).optional(),
  physicalProducts: z.string().max(500).optional(),
  giftQuantity: z.string().max(60).optional(),
  giftBudgetPerItem: z.string().max(60).optional(),
  deliveryDate: z.string().max(60).optional(),
  summary: z.string().max(1200).optional(),
  roughTimeline: z.string().max(300).optional(),
});
export type Brief = z.infer<typeof briefSchema>;

export const BRIEF_LABELS: Record<keyof Brief, string> = {
  company: "Company",
  stage: "Stage",
  goals: "Goals",
  audience: "Audience",
  services: "Services",
  timeline: "Timeline",
  budget: "Budget",
  references: "References you like",
  physicalProducts: "Physical products (Beazify)",
  giftQuantity: "Gift quantity",
  giftBudgetPerItem: "Budget per gift",
  deliveryDate: "Needed by",
  summary: "Suggested scope",
  roughTimeline: "Rough timeline",
};
