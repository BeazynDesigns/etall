import { z } from "zod";

/** Shared lead schema (contact form, /start short form, brief builder handoff). */
/**
 * Budget bands, asked as a range and never shown as our price. Naira for Nigerian projects;
 * dollar bands for international ones (separate bands, not a currency conversion).
 */
export const BUDGETS_NGN = ["Under ₦500k", "₦500k–₦2m", "₦2m–₦5m", "₦5m–₦15m", "₦15m+"] as const;
export const BUDGETS_USD = ["Under $1,000", "$1,000–$5,000", "$5,000–$15,000", "$15,000–$50,000", "$50,000+"] as const;
export const BUDGET_UNSURE = "Not sure yet";
export const BUDGETS = [...BUDGETS_NGN, ...BUDGETS_USD, BUDGET_UNSURE] as const;
export type Budget = (typeof BUDGETS)[number];
export type Currency = "NGN" | "USD";
export const budgetsFor = (c: Currency): readonly Budget[] => [...(c === "USD" ? BUDGETS_USD : BUDGETS_NGN), BUDGET_UNSURE];
export const currencyOf = (b?: string): Currency | null =>
  b && (BUDGETS_USD as readonly string[]).includes(b) ? "USD" : b && (BUDGETS_NGN as readonly string[]).includes(b) ? "NGN" : null;
export const TIMELINES = ["ASAP", "1–3 months", "3–6 months", "Just exploring"] as const;

export const leadSchema = z.object({
  source: z.enum(["contact", "start-form", "brief-builder"]),
  name: z.string().trim().min(2, "Tell us your name.").max(120),
  email: z.email("Enter an email like name@company.com.").max(200),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  website: z.string().trim().max(200).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  service: z.string().trim().max(60).optional().or(z.literal("")),
  budget: z.enum(BUDGETS).optional(),
  timeline: z.enum(TIMELINES).optional(),
  message: z.string().trim().min(10, "A sentence or two helps us prepare.").max(4000),
  consent: z.literal(true, { error: "Please agree so we can reply." }),
  brief: z.record(z.string(), z.unknown()).optional(),
  /** Honeypot: humans never fill this. */
  company_url: z.string().max(0).optional(),
  turnstileToken: z.string().optional(),
});

export type Lead = z.infer<typeof leadSchema>;

/** 0–100. Budget and timeline carry the most weight; a company site and a detailed message add confidence. */
export function scoreLead(l: Pick<Lead, "budget" | "timeline" | "website" | "message" | "service">) {
  // Same weight for the same band in either currency.
  const TIERS = [5, 25, 35, 45, 50];
  const b = l.budget ?? BUDGET_UNSURE;
  const tier = Math.max((BUDGETS_NGN as readonly string[]).indexOf(b), (BUDGETS_USD as readonly string[]).indexOf(b));
  const budget = tier >= 0 ? TIERS[tier] : 15;
  const timeline = { ASAP: 20, "1–3 months": 25, "3–6 months": 15, "Just exploring": 5 }[
    l.timeline ?? "Just exploring"
  ];
  const site = l.website ? 10 : 0;
  const detail = Math.min(15, Math.floor((l.message?.length ?? 0) / 40));
  return Math.min(100, budget + timeline + site + detail);
}
