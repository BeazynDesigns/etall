"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import { budgetsFor, currencyOf, TIMELINES } from "@/lib/leads";
import { CurrencyToggle, useBudgetCurrency } from "./CurrencyToggle";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

/**
 * Short lead form (Contact and /start). Never forces the AI. Server-validated with zod;
 * client shows inline errors, a honeypot catches bots, and failures always offer email.
 */
export function LeadForm({
  source,
  studioEmail,
  defaultService,
  defaultMessage,
  compact = false,
}: {
  source: "contact" | "start-form";
  studioEmail: string;
  defaultService?: string;
  defaultMessage?: string;
  compact?: boolean;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [budget, setBudget] = useState<string | undefined>();
  const [currency, setCurrency] = useBudgetCurrency();
  const [timeline, setTimeline] = useState<string | undefined>();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source,
        name: f.get("name"),
        email: f.get("email"),
        company: f.get("company") || undefined,
        website: f.get("website") || undefined,
        service: defaultService,
        budget,
        timeline,
        message: f.get("message"),
        consent: f.get("consent") === "on",
        company_url: f.get("company_url") || undefined,
      }),
    }).catch(() => null);
    if (res?.ok) {
      setState("done");
      track("cta_start_project", { via: source });
      return;
    }
    const data = (await res?.json().catch(() => null)) as {
      error?: string;
      fields?: Record<string, string>;
    } | null;
    setState("error");
    const fieldMsg = data?.fields ? Object.values(data.fields)[0] : undefined;
    setError(fieldMsg ?? data?.error ?? "We couldn't send this right now.");
  };

  if (state === "done")
    return (
      <div role="status" className="flex flex-col gap-3 rounded-card bg-surface p-6 md:p-8">
        <p className="text-h3">Thanks. It&apos;s with the team.</p>
        <p className="text-body text-muted">
          A strategist will reply within one working day (Lagos time). If it&apos;s urgent, email{" "}
          <a className="text-fg underline" href={`mailto:${studioEmail}`}>
            {studioEmail}
          </a>
          .
        </p>
      </div>
    );

  const chip = (selected: boolean) =>
    cn(
      "inline-flex min-h-11 pressable items-center rounded-pill border px-4 text-small",
      selected ? "border-transparent bg-fg text-bg" : "border-rule hover:border-fg",
    );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-2"
      aria-label={source === "contact" ? "Contact form" : "Project form"}
    >
      <div className={cn("grid gap-x-(--gutter)", !compact && "md:grid-cols-2")}>
        <Field label="Your name" name="name" required autoComplete="name" />
        <Field label="Work email" name="email" type="email" required autoComplete="email" inputMode="email" />
        <Field label="Company" name="company" autoComplete="organization" />
        <Field label="Website" name="website" type="url" inputMode="url" />
      </div>
      {source === "start-form" && (
        <>
          <fieldset className="mb-4 flex flex-col gap-3">
            <legend className="mb-2 flex w-full items-center justify-between gap-4">
              <span className="label-mono text-muted">Budget</span>
              <CurrencyToggle
                value={currency}
                onChange={(c) => {
                  setCurrency(c);
                  if (currencyOf(budget) && currencyOf(budget) !== c) setBudget(undefined);
                }}
              />
            </legend>
            <div className="flex flex-wrap gap-2">
              {budgetsFor(currency).map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={budget === b}
                  onClick={() => setBudget(budget === b ? undefined : b)}
                  className={chip(budget === b)}
                >
                  {b}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mb-4 flex flex-col gap-3">
            <legend className="mb-2 label-mono text-muted">Timeline</legend>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={timeline === t}
                  onClick={() => setTimeline(timeline === t ? undefined : t)}
                  className={chip(timeline === t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <Field
        label={source === "contact" ? "How can we help?" : "What are you building?"}
        name="message"
        multiline
        required
        defaultValue={defaultMessage}
        validate={(v) => (v.length < 10 ? "A sentence or two helps us prepare." : null)}
      />
      <input name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="flex items-start gap-3 text-small text-muted">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-1 size-5 shrink-0 accent-[var(--color-signal-magenta)]"
        />
        <span>
          I agree that Beazyn can store these details to reply to me, as described in the{" "}
          <Link href="/legal/privacy" className="text-fg underline">
            privacy policy
          </Link>
          .
        </span>
      </label>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={state === "busy"}
          className="h-14 pressable rounded-pill bg-fg px-8 text-body font-medium text-bg disabled:opacity-60"
        >
          {state === "busy" ? "Sending…" : source === "contact" ? "Send message" : "Send to Beazyn"}
        </button>
        <p role={state === "error" ? "alert" : undefined} className="text-small text-error">
          {state === "error" && (
            <>
              {error} You can also email{" "}
              <a href={`mailto:${studioEmail}`} className="underline">
                {studioEmail}
              </a>
              .
            </>
          )}
        </p>
      </div>
    </form>
  );
}
