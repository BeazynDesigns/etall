import { z } from "zod";
import { MODEL } from "@/lib/ai/client";
import { chatMessagesSchema, ndjson, preflight, runSignal } from "@/lib/ai/loop";
import { briefSchema } from "@/lib/ai/protocol";
import { BRIEF_SYSTEM } from "@/lib/ai/prompts";
import { BRIEF_TOOLS } from "@/lib/ai/tools";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

const body = z.object({
  messages: chatMessagesSchema,
  brief: briefSchema.partial(),
  session: z.string().min(8).max(64),
  consent: z.literal(true),
});

/** Brief builder (brief §6.2): main model, one question at a time, fills the brief via update_brief. */
export async function POST(req: Request) {
  const blocked = await preflight();
  if (blocked) return blocked;
  if (!(await rateLimit("ai-brief", clientIp(req), 40, 3600)).ok)
    return Response.json(
      { error: "Too many messages. Try the form instead.", fallback: true },
      { status: 429 },
    );

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const { messages, brief, session } = parsed.data;

  // The visitor can edit the brief panel directly; the current state rides on the latest turn.
  const history = messages.map((m, i) =>
    i === messages.length - 1
      ? { role: m.role, content: `<current_brief>${JSON.stringify(brief)}</current_brief>\n${m.content}` }
      : m,
  );

  return ndjson((emit) =>
    runSignal({
      route: "brief",
      session,
      model: MODEL,
      system: BRIEF_SYSTEM,
      effort: "low",
      toolNames: BRIEF_TOOLS,
      messages: history,
      emit,
      maxIterations: 6,
    }),
  );
}
