"use client";

import type { SignalEvent } from "@/lib/ai/protocol";

/** POST and read the Signal NDJSON stream. Returns null on success, or an error with a fallback hint. */
export async function streamSignal(
  url: string,
  body: unknown,
  onEvent: (e: SignalEvent) => void,
  signal?: AbortSignal,
) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  }).catch(() => null);
  if (!res) return { error: "You seem to be offline.", fallback: true };
  if (!res.ok || !res.body) {
    const data = (await res.json().catch(() => null)) as { error?: string; fallback?: boolean } | null;
    return { error: data?.error ?? "Signal is unavailable right now.", fallback: data?.fallback ?? true };
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line) onEvent(JSON.parse(line) as SignalEvent);
    }
  }
  return null;
}

export function sessionId() {
  const k = "signal-session";
  let id = sessionStorage.getItem(k);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(k, id);
  }
  return id;
}

export const CONSENT_KEY = "signal-consent-v1";
