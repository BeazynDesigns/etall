import { z } from "zod";
import { BRIEF_LABELS, briefSchema } from "@/lib/ai/protocol";
import { sendEmail } from "@/lib/server/email";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

const body = z.object({ email: z.email().max(200), brief: briefSchema.partial() });

/** "Email me this brief" (brief §6.2). Plain-text + simple HTML via Resend. */
export async function POST(req: Request) {
  if (!(await rateLimit("brief-email", clientIp(req), 3, 3600)).ok)
    return Response.json({ error: "Too many emails. Try again later." }, { status: 429 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter a valid email." }, { status: 400 });
  const { email, brief } = parsed.data;
  const rows = (Object.keys(BRIEF_LABELS) as (keyof typeof BRIEF_LABELS)[])
    .filter((k) => brief[k] && (!Array.isArray(brief[k]) || (brief[k] as string[]).length))
    .map(
      (k) =>
        [
          BRIEF_LABELS[k],
          Array.isArray(brief[k]) ? (brief[k] as string[]).join(", ") : String(brief[k]),
        ] as const,
    );
  const esc = (s: string) =>
    s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const r = await sendEmail({
    to: email,
    subject: `Your project brief${brief.company ? ` for ${brief.company}` : ""} · Beazyn`,
    text: `Here's the brief you made with Signal.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nReply to this email or book a call at https://www.beazyn.com/start to take it further.\n\nBeazyn · Lagos`,
    html: `<div style="font-family:system-ui,sans-serif;color:#0b0b0c;max-width:560px"><h1 style="font-weight:500">Your project brief</h1><table cellpadding="8" style="border-collapse:collapse;width:100%">${rows.map(([k, v]) => `<tr style="border-top:1px solid #e5e2da"><td style="color:#67645d;width:40%;vertical-align:top">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table><p>Reply to this email or <a href="https://www.beazyn.com/start">book a call</a> to take it further.</p><p style="color:#67645d">Beazyn · Lagos</p></div>`,
  });
  if (!r.ok)
    return Response.json(
      { error: "Email isn't available right now. Copy the brief or send it to the studio instead." },
      { status: 503 },
    );
  return Response.json({ ok: true });
}
