import { retrieve } from "@/lib/ai/retrieval";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

/** Command-palette search (brief §6.4): semantic when Upstash Vector is set, lexical otherwise. No LLM cost. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 120) ?? "";
  if (q.length < 2) return Response.json({ results: [] });
  if (!(await rateLimit("search", clientIp(req), 120, 60)).ok)
    return Response.json({ results: [] }, { status: 429 });
  const docs = await retrieve(q, 6);
  return Response.json({ results: docs.map((d) => ({ title: d.title, url: d.url, kind: d.kind })) });
}
