"use client";

import { useId, useState } from "react";

/** Newsletter capture (brief §5.6). Honest states: success, error, or "email us" when signups aren't live. */
export function NewsletterForm({ email: studioEmail }: { email: string }) {
  const id = useId();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("busy");
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), company_url: form.get("company_url") || undefined }),
    }).catch(() => null);
    if (res?.ok) {
      setState("done");
      return;
    }
    const data = (await res?.json().catch(() => null)) as { error?: string } | null;
    setState("error");
    setMessage(
      res?.status === 503
        ? `Signups open soon. Until then, write to ${studioEmail} and we'll add you.`
        : (data?.error ?? "Something went wrong. Please try again."),
    );
  };

  return (
    <section aria-labelledby={`${id}-h`} className="container-site py-section">
      <div className="grid gap-8 rounded-card bg-surface p-6 md:grid-cols-2 md:items-end md:p-12">
        <div className="flex flex-col gap-3">
          <h2 id={`${id}-h`} className="text-h2">
            Field notes, monthly.
          </h2>
          <p className="text-body text-muted">
            One email a month: what we&apos;re learning about brands, products and markets across Africa. No
            spam, unsubscribe anytime.
          </p>
        </div>
        {state === "done" ? (
          <p role="status" className="text-lead">
            You&apos;re in. Check your inbox to confirm.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor={`${id}-email`} className="sr-only">
                Email address
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="h-14 min-w-0 flex-1 rounded-pill border border-rule bg-bg px-6 text-body placeholder:text-muted focus:border-focus focus:outline-none"
              />
              <input
                name="company_url"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <button
                type="submit"
                disabled={state === "busy"}
                className="h-14 pressable rounded-pill bg-fg px-7 text-body font-medium text-bg disabled:opacity-60"
              >
                {state === "busy" ? "Subscribing…" : "Subscribe"}
              </button>
            </div>
            <p role={state === "error" ? "alert" : undefined} className="min-h-6 text-small text-muted">
              {state === "error" ? message : ""}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
