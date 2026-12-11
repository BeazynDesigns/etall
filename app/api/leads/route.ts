import { NextResponse } from "next/server";
import { leadSchema, scoreLead } from "@/lib/leads";
import { db } from "@/lib/server/db";
import { sendEmail } from "@/lib/server/email";
import { env } from "@/lib/server/env";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { verifyTurnstile } from "@/lib/server/turnstile";

/**
 * Lead intake (contact form, /start form, brief builder). zod-validated, rate limited,
 * honeypot + Turnstile, stored in Supabase, emailed to the studio, high scores alerted.
 * If nothing is configured it says so, and the UI offers the email address instead.
 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = await rateLimit("leads", ip, 5, 600);
  if (!rl.ok)
    return NextResponse.json({ error: "Too many submissions. Please email us instead." }, { status: 429 });

  const json = await req.json().catch(() => null);
  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Check the highlighted fields.",
        fields: Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])),
      },
      { status: 400 },
    );
  }
  const lead = parsed.data;
  // Bots fill the honeypot: pretend success, store nothing.
  if (lead.company_url) return NextResponse.json({ ok: true });
  if (!(await verifyTurnstile(lead.turnstileToken, ip)))
    return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 400 });

  const score = scoreLead(lead);
  const record = {
    source: lead.source,
    name: lead.name,
    email: lead.email,
    company: lead.company || null,
    website: lead.website || null,
    phone: lead.phone || null,
    service: lead.service || null,
    budget: lead.budget ?? null,
    timeline: lead.timeline ?? null,
    message: lead.message,
    brief: lead.brief ?? null,
    score,
    consent: lead.consent,
  };

  let stored = false;
  let notified = false;
  if (db) {
    const { error } = await db.from("leads").insert(record);
    stored = !error;
    if (error) console.error("Lead insert failed", error.message);
  }
  if (env.leadAlertTo) {
    const text = [
      `New ${lead.source} lead · score ${score}/100`,
      `${lead.name} <${lead.email}>${lead.company ? ` · ${lead.company}` : ""}`,
      lead.website && `Website: ${lead.website}`,
      lead.phone && `Phone: ${lead.phone}`,
      lead.service && `Service: ${lead.service}`,
      lead.budget && `Budget: ${lead.budget}`,
      lead.timeline && `Timeline: ${lead.timeline}`,
      "",
      lead.message,
      lead.brief ? `\nBrief:\n${JSON.stringify(lead.brief, null, 2)}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const r = await sendEmail({
      to: env.leadAlertTo,
      subject: `${score >= 60 ? "🔥 " : ""}New lead: ${lead.name}${lead.company ? `, ${lead.company}` : ""}`,
      text,
      replyTo: lead.email,
    });
    notified = r.ok;
  }
  if (score >= 60 && env.slackWebhook) {
    await fetch(env.slackWebhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text: `🔥 High-score lead (${score}): ${lead.name} ${lead.company ?? ""} · ${lead.budget ?? ""} · ${lead.email}`,
      }),
    }).catch(() => {});
  }

  if (!stored && !notified)
    return NextResponse.json(
      { error: "We couldn't send this right now. Please email us directly." },
      { status: 503 },
    );
  return NextResponse.json({ ok: true, score });
}
