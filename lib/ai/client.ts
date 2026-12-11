import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/**
 * Claude via the official Anthropic SDK (brief §6.5). Models are env-configurable.
 * - Main model (brief builder, Brand Spark, TL;DRs worth reading): Claude Opus 5.5.
 * - Fast model (concierge chat, routing, search answers): Claude Haiku 5.5.
 */
export const MODEL = process.env.AI_MODEL || "claude-opus-5-5";
export const FAST_MODEL = process.env.AI_FAST_MODEL || "claude-haiku-5-5";

export const isAiConfigured = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
export const anthropic = isAiConfigured ? new Anthropic() : null;

/** Server-side refusal fallback (beta) for Opus/Fable/Sonnet-5.5-class models; not offered for Haiku. */
export const FALLBACK_BETA = "server-side-fallback-2026-07-01";
export const supportsServerFallback = (model: string) => /^claude-(opus-5|fable-5|sonnet-5-5)/.test(model);

/** USD per million tokens (input, output). Used for the daily spend cap. */
const PRICES: Record<string, [number, number]> = {
  "claude-opus-5-5": [4, 20],
  "claude-sonnet-5-5": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5],
};
export function costUsd(
  model: string,
  usage: {
    input_tokens?: number | null;
    output_tokens?: number | null;
    cache_read_input_tokens?: number | null;
    cache_creation_input_tokens?: number | null;
  },
) {
  const [inp, out] = PRICES[model] ?? [4, 20];
  const cachedRead = usage.cache_read_input_tokens ?? 0;
  const cachedWrite = usage.cache_creation_input_tokens ?? 0;
  return (
    ((usage.input_tokens ?? 0) * inp +
      cachedRead * inp * 0.1 +
      cachedWrite * inp * 1.25 +
      (usage.output_tokens ?? 0) * out) /
    1e6
  );
}
