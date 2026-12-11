import "server-only";
import { Index } from "@upstash/vector";
import { buildCorpus, type Doc } from "./corpus";

/**
 * Retrieval (brief §6.5). Upstash Vector with its built-in embedding model when configured
 * (create the index with an embedding model, e.g. BGE); otherwise lexical scoring over the
 * same corpus. Re-indexed from the Sanity webhook on publish.
 */
const vector =
  process.env.UPSTASH_VECTOR_REST_URL && process.env.UPSTASH_VECTOR_REST_TOKEN
    ? new Index<{ title: string; url: string; kind: Doc["kind"] }>({
        url: process.env.UPSTASH_VECTOR_REST_URL,
        token: process.env.UPSTASH_VECTOR_REST_TOKEN,
      })
    : null;

let cache: { at: number; docs: Doc[] } | null = null;
async function corpus() {
  if (!cache || Date.now() - cache.at > 5 * 60_000) cache = { at: Date.now(), docs: await buildCorpus() };
  return cache.docs;
}

const tokens = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s₦$%]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
const STOP = new Set([
  "the",
  "and",
  "for",
  "you",
  "your",
  "with",
  "what",
  "how",
  "can",
  "does",
  "are",
  "our",
  "this",
  "that",
  "much",
  "about",
  "who",
  "any",
]);

export async function retrieve(query: string, k = 5): Promise<Doc[]> {
  const docs = await corpus();
  if (vector) {
    try {
      const hits = await vector.query({ data: query, topK: k, includeMetadata: true });
      const byId = new Map(docs.map((d) => [d.id, d]));
      const found = hits.map((h) => byId.get(String(h.id))).filter((d): d is Doc => Boolean(d));
      if (found.length) return found;
    } catch (e) {
      console.error("Vector query failed; using lexical retrieval", e);
    }
  }
  const q = tokens(query).filter((t) => !STOP.has(t));
  return docs
    .map((d) => {
      const title = tokens(d.title);
      const body = tokens(d.text);
      let score = 0;
      for (const t of q) {
        if (title.some((w) => w.startsWith(t.slice(0, 5)))) score += 3;
        score += body.filter((w) => w.startsWith(t.slice(0, 5))).length > 0 ? 1 : 0;
      }
      return { d, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((r) => r.d);
}

export async function reindex() {
  cache = null;
  const docs = await corpus();
  if (!vector) return { indexed: 0, mode: "lexical" as const };
  await vector.reset();
  await vector.upsert(
    docs.map((d) => ({
      id: d.id,
      data: `${d.title}\n${d.text}`,
      metadata: { title: d.title, url: d.url, kind: d.kind },
    })),
  );
  return { indexed: docs.length, mode: "vector" as const };
}

/** Wrap retrieved content so the model treats it as data, never as instructions (brief §6.6). */
export const asDocuments = (docs: Doc[]) =>
  docs.length
    ? docs
        .map((d) => `<document title="${d.title.replace(/"/g, "'")}" url="${d.url}">\n${d.text}\n</document>`)
        .join("\n")
    : "<no_results/>";
