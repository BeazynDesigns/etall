"use client";

import Link from "next/link";
import { useCallback, useId, useState } from "react";
import { sessionId, CONSENT_KEY } from "@/components/ai/stream";
import { Turnstile, turnstileEnabled } from "@/components/ai/Turnstile";
import { SignalOrb } from "@/components/os/SignalOrb";
import type { SparkResult } from "@/lib/ai/spark";
import { track } from "@/lib/analytics/track";
import { START_HREF } from "@/lib/site";
import { SparkResults } from "./SparkResults";

/** Brand Spark (brief §6.3): name + industry + three vibe words → three directions. */
export function BrandSpark({ headingLevel = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const id = useId();
  const [result, setResult] = useState<SparkResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string>();
  const [copied, setCopied] = useState(false);
  const onToken = useCallback((t: string) => setToken(t), []);
  const H = headingLevel;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("consent") !== "on") {
      setError("Please tick the box so Signal can run.");
      return;
    }
    localStorage.setItem(CONSENT_KEY, "1");
    setBusy(true);
    setError(null);
    const res = await fetch("/api/ai/spark", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"),
        industry: f.get("industry"),
        vibe: [f.get("v1"), f.get("v2"), f.get("v3")],
        turnstileToken: token,
        session: sessionId(),
        consent: true,
      }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as (SparkResult & { error?: string }) | null;
    setBusy(false);
    if (!res?.ok || !data?.directions) {
      setError(
        data?.error ??
          "Brand Spark isn't available right now. Start a project and our designers will explore directions with you.",
      );
      return;
    }
    setResult(data);
    track("spark_generated", { industry: data.input.industry });
  };

  const shareUrl = result?.id
    ? `${typeof window !== "undefined" ? window.location.origin : "https://beazyn.com"}/spark/${result.id}`
    : null;
  const share = async () => {
    if (!shareUrl) return;
    if (navigator.share) {
      await navigator.share({ title: `${result!.input.name} · Brand Spark`, url: shareUrl }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
  };

  const field =
    "h-14 w-full rounded-[16px] border border-rule bg-bg px-4 text-body text-fg placeholder:text-muted focus:border-focus focus:outline-none";
  return (
    <section aria-labelledby={`${id}-h`} className="container-site py-section">
      <div className="flex flex-col gap-8 rounded-card bg-surface p-5 md:p-12">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 label-mono text-muted">
            <SignalOrb size={18} state={busy ? "answering" : "idle"} /> Brand Spark
          </p>
          <H id={`${id}-h`} className="text-h2">
            Three directions for your brand, <em className="text-muted not-italic">in seconds.</em>
          </H>
          <p className="max-w-2xl text-body text-muted">
            A quick AI exploration to start the conversation. Colors, type and a line for each, plus a look at
            it on merch.
          </p>
        </div>
        {!result && (
          <form onSubmit={submit} className="grid gap-3 md:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="label-mono text-muted">Brand name</span>
              <input name="name" required maxLength={40} className={field} placeholder="Ayo Kitchen" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="label-mono text-muted">Industry</span>
              <input name="industry" required maxLength={60} className={field} placeholder="Packaged food" />
            </label>
            <fieldset className="flex flex-col gap-1 md:col-span-2">
              <legend className="mb-1 label-mono text-muted">Three words for the vibe</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {["v1", "v2", "v3"].map((n, i) => (
                  <input
                    key={n}
                    name={n}
                    required
                    maxLength={20}
                    aria-label={`Vibe word ${i + 1}`}
                    placeholder={["warm", "proud", "modern"][i]}
                    className={field}
                  />
                ))}
              </div>
            </fieldset>
            <label className="flex items-start gap-3 text-small text-muted md:col-span-2">
              <input type="checkbox" name="consent" className="mt-1 size-5 shrink-0" /> I understand this is
              generated by AI and my inputs are processed by Beazyn&apos;s AI provider (
              <Link href="/legal/privacy" className="underline">
                privacy
              </Link>
              ).
            </label>
            <Turnstile onToken={onToken} />
            <div className="flex flex-wrap items-center gap-4 md:col-span-2">
              <button
                type="submit"
                disabled={busy || (turnstileEnabled && !token)}
                className="h-14 pressable rounded-pill bg-fg px-7 text-body font-medium text-bg disabled:opacity-50"
              >
                {busy ? "Sparking…" : "Generate directions"}
              </button>
              <p role={error ? "alert" : undefined} className="text-small text-error">
                {error}
              </p>
            </div>
          </form>
        )}
        {busy && (
          <p aria-live="polite" className="label-mono text-muted">
            Mixing palettes and setting type…
          </p>
        )}
        {result && (
          <>
            <SparkResults result={result} />
            <div className="flex flex-wrap gap-3">
              <Link
                href={`${START_HREF}?service=brand&q=${encodeURIComponent(`Brand Spark for ${result.input.name} (${result.input.industry}): I'd like to develop direction "${result.directions[0]?.name}".`)}`}
                className="inline-flex h-14 pressable items-center rounded-pill bg-fg px-7 text-body text-bg"
              >
                Develop this direction with us →
              </Link>
              {shareUrl && (
                <button
                  type="button"
                  onClick={share}
                  className="h-14 pressable rounded-pill border border-rule px-6 text-body"
                >
                  <span aria-live="polite">{copied ? "Link copied" : "Share result"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setResult(null)}
                className="h-14 pressable rounded-pill px-6 text-body text-muted hover:text-fg"
              >
                Try another
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
