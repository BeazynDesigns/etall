import "server-only";
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { db } from "@/lib/server/db";
import { env } from "@/lib/server/env";

const redis =
  env.upstashUrl && env.upstashToken ? new Redis({ url: env.upstashUrl, token: env.upstashToken }) : null;
const memorySpend = new Map<string, number>();
const DAILY_BUDGET = Number(process.env.AI_DAILY_BUDGET_USD ?? 25);
const today = () => new Date().toISOString().slice(0, 10);

/** Daily spend cap (brief §6.6): over budget → AI routes return 503 and the UI falls back to the form. */
export async function overBudget() {
  const key = `ai:spend:${today()}`;
  const spent = redis ? Number((await redis.get<number>(key)) ?? 0) : (memorySpend.get(key) ?? 0);
  return spent >= DAILY_BUDGET;
}

export async function recordSpend(usd: number) {
  if (!usd) return;
  const key = `ai:spend:${today()}`;
  if (redis) {
    await redis.incrbyfloat(key, usd);
    await redis.expire(key, 60 * 60 * 48);
  } else memorySpend.set(key, (memorySpend.get(key) ?? 0) + usd);
}

/** Strip contact details before anything is logged. */
export const redact = (s: string) =>
  s
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[phone]")
    .slice(0, 600);

export const hashSession = (id: string) =>
  createHash("sha256").update(`beazyn:${id}`).digest("hex").slice(0, 16);

/** Anonymised conversation log for weekly review (brief §6.6). Kept 30 days (see privacy policy). */
export async function logTurn(entry: {
  route: string;
  session: string;
  question: string;
  answer: string;
  model: string;
  costUsd: number;
  tools: string[];
  refused?: boolean;
}) {
  if (!db) return;
  await db.from("ai_logs").insert({
    route: entry.route,
    session_hash: hashSession(entry.session),
    question: redact(entry.question),
    answer: redact(entry.answer),
    model: entry.model,
    cost_usd: entry.costUsd,
    tools: entry.tools,
    refused: entry.refused ?? false,
  });
}
