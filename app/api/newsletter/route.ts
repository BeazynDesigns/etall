import { NextResponse } from "next/server";
import { z } from "zod";
import { resend } from "@/lib/server/email";
import { env } from "@/lib/server/env";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

const schema = z.object({ email: z.email().max(200), company_url: z.string().max(0).optional() });

/** Newsletter signup into a Resend segment (double opt-in is handled by the welcome email in Resend). */
export async function POST(req: Request) {
  const rl = await rateLimit("newsletter", clientIp(req), 5, 600);
  if (!rl.ok) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  if (parsed.data.company_url) return NextResponse.json({ ok: true });
  if (!resend || !env.resendNewsletterSegment)
    return NextResponse.json({ error: "Signups open soon." }, { status: 503 });
  const { error } = await resend.contacts.create({
    email: parsed.data.email,
    unsubscribed: false,
    segments: [{ id: env.resendNewsletterSegment }],
  });
  if (error && !/already exists/i.test(error.message))
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
