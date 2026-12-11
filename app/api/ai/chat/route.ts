import { z } from "zod";
import { FAST_MODEL } from "@/lib/ai/client";
import { chatMessagesSchema, ndjson, preflight, runSignal } from "@/lib/ai/loop";
import { CONCIERGE_SYSTEM } from "@/lib/ai/prompts";
import { CONCIERGE_TOOLS } from "@/lib/ai/tools";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

const body = z.object({
  messages: chatMessagesSchema,
  page: z
    .string()
    .max(200)
    .regex(/^\/[\w\-/]*$/)
    .optional(),
  session: z.string().min(8).max(64),
  consent: z.literal(true),
});

/** Studio concierge (brief §6.1): fast model, RAG over site content, generative UI cards. */
export async function POST(req: Request) {
  const blocked = await preflight();
  if (blocked) return blocked;
  const ip = clientIp(req);
  if (!(await rateLimit("ai-chat", ip, 30, 600)).ok)
    return Response.json(
      { error: "You're going fast. Try again in a few minutes.", fallback: true },
      { status: 429 },
    );

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const { messages, page, session } = parsed.data;

  // Page context rides on the latest user turn so the cached system prompt never changes.
  const history = messages.map((m, i) =>
    i === messages.length - 1 && page
      ? { role: m.role, content: `<context page="${page}"/>\n${m.content}` }
      : m,
  );

  return ndjson((emit) =>
    runSignal({
      route: "chat",
      session,
      model: FAST_MODEL,
      system: CONCIERGE_SYSTEM,
      effort: "low",
      toolNames: CONCIERGE_TOOLS,
      messages: history,
      emit,
      maxIterations: 4,
    }),
  );
}
