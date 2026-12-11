import "server-only";
import { Resend } from "resend";
import { env } from "./env";

export const resend = env.resendKey ? new Resend(env.resendKey) : null;

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}) {
  if (!resend) return { ok: false as const, reason: "not-configured" };
  const { error } = await resend.emails.send({ from: env.resendFrom, ...opts });
  return error ? { ok: false as const, reason: error.message } : { ok: true as const };
}
