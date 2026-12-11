import "server-only";
import { env } from "./env";

/** Cloudflare Turnstile check (brief §6.6). Passes when not configured (local dev). */
export async function verifyTurnstile(token: string | undefined | null, ip?: string) {
  if (!env.turnstileSecret) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret: env.turnstileSecret, response: token });
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}
