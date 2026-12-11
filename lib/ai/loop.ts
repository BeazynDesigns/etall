import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { anthropic, costUsd, FALLBACK_BETA, isAiConfigured, supportsServerFallback } from "./client";
import { logTurn, overBudget, recordSpend } from "./guard";
import type { SignalEvent } from "./protocol";
import { runTool, toolDefs, type ToolContext } from "./tools";

export const chatMessagesSchema = z
  .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
  .min(1)
  .max(24)
  .refine(
    (m) => m[0].role === "user" && m.at(-1)!.role === "user",
    "Conversation must start and end with the visitor",
  );

/** NDJSON response the browser reads line by line. */
export function ndjson(run: (emit: (e: SignalEvent) => void) => Promise<void>) {
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: SignalEvent) => controller.enqueue(enc.encode(`${JSON.stringify(e)}\n`));
      try {
        await run(emit);
      } catch (e) {
        console.error("Signal stream failed", e);
        const rate = e instanceof Anthropic.RateLimitError;
        emit({
          t: "error",
          message: rate ? "Signal is busy right now." : "Signal hit a problem.",
          fallback: true,
        });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

/** Common pre-flight: configured, under the daily budget. */
export async function preflight() {
  if (!isAiConfigured || !anthropic)
    return Response.json({ error: "Signal isn't switched on yet.", fallback: true }, { status: 503 });
  if (await overBudget())
    return Response.json({ error: "Signal is resting for today.", fallback: true }, { status: 503 });
  return null;
}

/**
 * Streaming manual tool loop (official SDK: messages.stream + finalMessage).
 * Tool inputs stream eagerly and are validated with zod before running; refusals stop the
 * turn before any tool runs; Opus-class models get server-side refusal fallbacks.
 */
export async function runSignal(opts: {
  route: string;
  session: string;
  model: string;
  system: string;
  effort: "low" | "medium" | "high";
  toolNames: string[];
  messages: Anthropic.Beta.BetaMessageParam[];
  emit: (e: SignalEvent) => void;
  maxIterations?: number;
}) {
  const client = anthropic!;
  const ctx: ToolContext = { emit: opts.emit, sources: new Map(), state: {} };
  const messages = [...opts.messages];
  const tools = toolDefs(opts.toolNames);
  const usedTools: string[] = [];
  let spend = 0;
  let answer = "";
  let refused = false;
  const fallback = supportsServerFallback(opts.model);

  for (let i = 0; i < (opts.maxIterations ?? 5); i++) {
    const stream = client.beta.messages.stream({
      model: opts.model,
      max_tokens: 4000,
      // Stable system prompt first, cached; per-request context lives in the messages.
      system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
      tools,
      messages,
      output_config: { effort: opts.effort },
      ...(fallback ? { betas: [FALLBACK_BETA], fallbacks: "default" as const } : {}),
    });
    stream.on("text", (d) => {
      answer += d;
      opts.emit({ t: "text", d });
    });
    const message = await stream.finalMessage();
    spend += costUsd(opts.model, message.usage);

    if (message.stop_reason === "refusal") {
      refused = true;
      opts.emit({
        t: "text",
        d: "\n\nI can't help with that one. If it's about a project, I'm happy to connect you with someone at the studio.",
      });
      break;
    }
    if (message.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: message.content });
      continue;
    }
    const calls = message.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
    if (message.stop_reason !== "tool_use" || !calls.length) break;

    messages.push({ role: "assistant", content: message.content });
    const results = await Promise.all(
      calls.map(async (c) => {
        usedTools.push(c.name);
        const r = await runTool(c.name, c.input, ctx);
        return {
          type: "tool_result" as const,
          tool_use_id: c.id,
          content: r.content,
          is_error: r.isError || undefined,
        };
      }),
    );
    // All tool results in one user message (keeps parallel tool use working).
    messages.push({ role: "user", content: results });
    if (answer && !answer.endsWith("\n")) {
      answer += "\n\n";
      opts.emit({ t: "text", d: "\n\n" });
    }
  }

  if (ctx.sources.size)
    opts.emit({
      t: "card",
      card: { kind: "sources", items: [...ctx.sources].map(([url, title]) => ({ url, title })) },
    });
  opts.emit({ t: "done", refused, complete: ctx.state.complete });

  await recordSpend(spend);
  const last = opts.messages.at(-1);
  await logTurn({
    route: opts.route,
    session: opts.session,
    question: typeof last?.content === "string" ? last.content : "",
    answer,
    model: opts.model,
    costUsd: spend,
    tools: usedTools,
    refused,
  }).catch(() => {});
}
