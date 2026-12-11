import { randomBytes } from "node:crypto";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { anthropic, costUsd, FALLBACK_BETA, MODEL, supportsServerFallback } from "@/lib/ai/client";
import { logTurn, recordSpend } from "@/lib/ai/guard";
import { preflight } from "@/lib/ai/loop";
import { SPARK_SYSTEM } from "@/lib/ai/prompts";
import { SPARK_FONT_IDS, type SparkDirection, type SparkResult } from "@/lib/ai/spark";
import { db } from "@/lib/server/db";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { verifyTurnstile } from "@/lib/server/turnstile";

const input = z.object({
  name: z.string().trim().min(1).max(40),
  industry: z.string().trim().min(2).max(60),
  vibe: z.tuple([
    z.string().trim().min(2).max(20),
    z.string().trim().min(2).max(20),
    z.string().trim().min(2).max(20),
  ]),
  turnstileToken: z.string().optional(),
  session: z.string().min(8).max(64),
  consent: z.literal(true),
});

// Kept to what structured outputs support; lengths and hex formats are enforced after parsing.
const output = z.object({
  directions: z.array(
    z.object({
      name: z.string(),
      concept: z.string(),
      palette: z.array(z.string()),
      display: z.enum(SPARK_FONT_IDS as [string, ...string[]]),
      body: z.enum(SPARK_FONT_IDS as [string, ...string[]]),
      tagline: z.string(),
    }),
  ),
});

const HEX = /^#[0-9a-f]{6}$/i;
const FALLBACK_PALETTE = ["#0B0B0C", "#F4F1EA", "#D51F76", "#FCAA1D", "#8A8780"];

/** Brand Spark (brief §6.3): three directions, structured output, Turnstile + rate limit, shareable. */
export async function POST(req: Request) {
  const blocked = await preflight();
  if (blocked) return blocked;
  const ip = clientIp(req);
  if (!(await rateLimit("ai-spark", ip, 5, 3600)).ok)
    return Response.json(
      { error: "That's five sparks this hour. Come back soon, or start a project with us." },
      { status: 429 },
    );

  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Fill in the name, industry and three words." }, { status: 400 });
  const { name, industry, vibe, turnstileToken, session } = parsed.data;
  if (!(await verifyTurnstile(turnstileToken, ip)))
    return Response.json({ error: "Verification failed. Please try again." }, { status: 400 });

  const fallback = supportsServerFallback(MODEL);
  const res = await anthropic!.beta.messages.parse({
    model: MODEL,
    max_tokens: 4000,
    system: [{ type: "text", text: SPARK_SYSTEM, cache_control: { type: "ephemeral" } }],
    messages: [
      {
        role: "user",
        content: `<visitor_input>\nBrand name: ${name}\nIndustry: ${industry}\nVibe: ${vibe.join(", ")}\n</visitor_input>\n\nAllowed font ids: ${SPARK_FONT_IDS.join(", ")}`,
      },
    ],
    output_config: { effort: "medium", format: betaZodOutputFormat(output) },
    ...(fallback ? { betas: [FALLBACK_BETA], fallbacks: "default" as const } : {}),
  });
  const spend = costUsd(MODEL, res.usage);
  await recordSpend(spend);

  if (res.stop_reason === "refusal" || !res.parsed_output) {
    await logTurn({
      route: "spark",
      session,
      question: `${industry} / ${vibe.join(",")}`,
      answer: "",
      model: MODEL,
      costUsd: spend,
      tools: [],
      refused: true,
    }).catch(() => {});
    return Response.json(
      { error: "Spark couldn't make directions for that one. Try different words." },
      { status: 422 },
    );
  }

  const directions: SparkDirection[] = res.parsed_output.directions.slice(0, 3).map((d) => {
    const palette = d.palette.filter((c) => HEX.test(c)).slice(0, 5);
    return {
      name: d.name.slice(0, 40),
      concept: d.concept.slice(0, 220),
      palette: palette.length === 5 ? palette : [...palette, ...FALLBACK_PALETTE].slice(0, 5),
      display: d.display as SparkDirection["display"],
      body: d.body as SparkDirection["body"],
      tagline: d.tagline.slice(0, 80),
    };
  });

  const result: SparkResult = { input: { name, industry, vibe }, directions };
  if (db) {
    const id = randomBytes(6).toString("base64url");
    const { error } = await db
      .from("spark_results")
      .insert({ id, input: result.input, result: { directions } });
    if (!error) result.id = id;
  }
  await logTurn({
    route: "spark",
    session,
    question: `${industry} / ${vibe.join(",")}`,
    answer: directions.map((d) => d.name).join(", "),
    model: MODEL,
    costUsd: spend,
    tools: [],
  }).catch(() => {});
  return Response.json(result);
}
