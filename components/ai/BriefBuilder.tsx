"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Sheet } from "@/components/os/Sheet";
import { SignalOrb } from "@/components/os/SignalOrb";
import { type Brief, BRIEF_LABELS, type Card, SERVICE_ENUM } from "@/lib/ai/protocol";
import { track } from "@/lib/analytics/track";
import { budgetsFor, currencyOf, TIMELINES } from "@/lib/leads";
import { CurrencyToggle, useBudgetCurrency } from "@/components/forms/CurrencyToggle";
import { cn } from "@/lib/utils/cn";
import { SignalCard } from "./Cards";
import { CONSENT_KEY, sessionId, streamSignal } from "./stream";

type Msg = { role: "user" | "assistant"; content: string; cards: Card[] };
const SERVICE_LABEL: Record<string, string> = {
  brand: "Brand",
  digital: "Web & app",
  ai: "AI",
  growth: "Growth",
  make: "Make (Beazify)",
};
const STAGES = [
  "Idea",
  "Pre-seed / seed",
  "Series A+",
  "Established business",
  "Enterprise / public sector",
] as const;
const OPENER = "Tell me what you're building. A sentence or two is plenty to start.";
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

/** AI brief builder (brief §6.2). Conversation on one side, a live editable brief on the other. */
export function BriefBuilder({ studioEmail, calLink }: { studioEmail: string; calLink: string | null }) {
  const params = useSearchParams();
  const seedQ = params.get("q") ?? "";
  const seedService = params.get("service");
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: OPENER, cards: [] }]);
  const [brief, setBrief] = useState<Brief>(() =>
    seedService && (SERVICE_ENUM as readonly string[]).includes(seedService)
      ? { services: [seedService as Brief["services"] extends (infer U)[] | undefined ? U : never] }
      : {},
  );
  const [input, setInput] = useState(seedQ);
  const [busy, setBusy] = useState(false);
  const [currency] = useBudgetCurrency();
  const [complete, setComplete] = useState(false);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const consented = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(CONSENT_KEY) === "1",
    () => false,
  );
  const [askConsent, setAskConsent] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const inputId = useId();

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    if (localStorage.getItem(CONSENT_KEY) !== "1") {
      setAskConsent(true);
      return;
    }
    setInput("");
    const convo = [...msgs, { role: "user" as const, content, cards: [] }];
    setMsgs([...convo, { role: "assistant", content: "", cards: [] }]);
    setBusy(true);
    // The opener is static UI copy, not a model turn.
    const apiMessages = convo.slice(1).map(({ role, content }) => ({ role, content }));
    const err = await streamSignal(
      "/api/ai/brief",
      { messages: apiMessages, brief, session: sessionId(), consent: true },
      (e) => {
        if (e.t === "brief") setBrief((b) => ({ ...b, ...e.patch }));
        else if (e.t === "done" && e.complete) {
          setComplete(true);
          track("brief_completed", { via: "signal" });
        } else
          setMsgs((m) => {
            const copy = [...m];
            const last = { ...copy[copy.length - 1] };
            if (e.t === "text") last.content += e.d;
            if (e.t === "card" && e.card.kind !== "sources") last.cards = [...last.cards, e.card];
            if (e.t === "error") last.content += e.message;
            copy[copy.length - 1] = last;
            return copy;
          });
      },
    );
    if (err) {
      setMsgs((m) => m.slice(0, -1));
      setUnavailable(err.error);
    }
    setBusy(false);
  };

  const lastAssistant = [...msgs].reverse().find((m) => m.role === "assistant")?.content ?? "";
  const quick =
    !busy && /budget/i.test(lastAssistant) && !brief.budget
      ? budgetsFor(currency)
      : !busy && /timeline|when do you|by when|how soon/i.test(lastAssistant) && !brief.timeline
        ? TIMELINES
        : [];
  const filled = (Object.keys(BRIEF_LABELS) as (keyof Brief)[]).filter((k) =>
    Array.isArray(brief[k]) ? (brief[k] as unknown[]).length : brief[k],
  ).length;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-(--gutter) lg:grid-cols-12">
      <section
        aria-label="Conversation with Signal"
        className="flex min-h-[32rem] min-w-0 flex-col rounded-card bg-surface lg:col-span-7"
      >
        <div
          ref={log}
          className="flex max-h-[60svh] flex-1 flex-col gap-5 overflow-y-auto p-5 md:p-8"
          data-lenis-prevent
          aria-live="polite"
          aria-busy={busy}
        >
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <p
                key={i}
                className="ml-auto max-w-[85%] rounded-[18px] rounded-br-[6px] bg-fg px-4 py-2.5 text-bg"
              >
                {m.content}
              </p>
            ) : (
              <div key={i} className="flex max-w-[92%] gap-3">
                <SignalOrb
                  size={22}
                  state={busy && i === msgs.length - 1 ? "answering" : "idle"}
                  className="mt-1"
                />
                <div className="flex flex-col gap-3">
                  <p className="text-lead whitespace-pre-wrap">
                    {m.content || (busy && i === msgs.length - 1 ? "…" : "")}
                  </p>
                  {m.cards.map((c, j) => (
                    <SignalCard key={j} card={c} />
                  ))}
                </div>
              </div>
            ),
          )}
          {unavailable && (
            <p role="alert" className="rounded-card border border-rule p-4 text-body">
              {unavailable} Use the short form below instead. It goes to the same people.
            </p>
          )}
        </div>
        {askConsent && (
          <div className="mx-5 mb-3 flex flex-col gap-3 rounded-card bg-fg/[0.06] p-4 text-small md:mx-8">
            <p>
              Signal is an AI assistant. Messages go to our AI provider to generate replies and are kept
              anonymised for up to 30 days. Your brief is stored only when you send it. Don&apos;t share
              sensitive information.
            </p>
            <button
              type="button"
              className="h-11 w-fit pressable rounded-pill bg-fg px-5 text-bg"
              onClick={() => {
                localStorage.setItem(CONSENT_KEY, "1");
                window.dispatchEvent(new StorageEvent("storage", { key: CONSENT_KEY }));
                setAskConsent(false);
                setTimeout(() => void send(input), 0);
              }}
            >
              OK, continue
            </button>
          </div>
        )}
        {quick.length > 0 && (
          <div className="flex flex-wrap gap-2 px-5 pb-3 md:px-8" aria-label="Quick replies">
            {quick.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => void send(qr)}
                className="min-h-11 pressable rounded-pill border border-rule px-4 text-small hover:border-fg"
              >
                {qr}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="flex items-end gap-2 border-t border-rule p-3 md:p-4"
        >
          <label htmlFor={inputId} className="sr-only">
            Your answer
          </label>
          <textarea
            id={inputId}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder={
              msgs.length === 1 ? "A new brand and website for our fintech launch…" : "Your answer…"
            }
            className="max-h-40 min-h-12 flex-1 resize-none rounded-[20px] bg-bg px-4 py-3 text-body placeholder:text-muted focus:outline-2 focus:outline-focus"
            disabled={Boolean(unavailable)}
          />
          <button
            type="submit"
            disabled={busy || !input.trim() || Boolean(unavailable)}
            className="h-12 pressable rounded-pill bg-fg px-5 text-body text-bg disabled:opacity-40"
          >
            Send
          </button>
        </form>
        <p className={cn("px-5 pb-4 text-small text-muted md:px-8", consented && "hidden")}>
          Signal is AI. A person at the studio reads every brief.
        </p>
      </section>

      {/* Desktop: live brief panel */}
      <aside className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <BriefPanel
            brief={brief}
            setBrief={setBrief}
            complete={complete}
            studioEmail={studioEmail}
            calLink={calLink}
          />
        </div>
      </aside>

      {/* Phone: brief as an OS sheet */}
      <button
        type="button"
        onClick={() => setSheet(true)}
        className="flex pressable items-center justify-between rounded-card border border-rule p-4 lg:hidden"
      >
        <span className="flex flex-col text-left">
          <span className="label-mono text-muted">Your brief</span>
          <span className="text-body">
            {filled} of {Object.keys(BRIEF_LABELS).length} details{complete ? " · ready to send" : ""}
          </span>
        </span>
        <span aria-hidden="true">↑</span>
      </button>
      <Sheet
        open={sheet}
        onClose={() => setSheet(false)}
        title="Your brief"
        description="Edit anything. Nothing is sent until you choose to."
      >
        <BriefPanel
          brief={brief}
          setBrief={setBrief}
          complete={complete}
          studioEmail={studioEmail}
          calLink={calLink}
          bare
        />
      </Sheet>
    </div>
  );
}

function BriefPanel({
  brief,
  setBrief,
  complete,
  studioEmail,
  calLink,
  bare,
}: {
  brief: Brief;
  setBrief: (fn: (b: Brief) => Brief) => void;
  complete: boolean;
  studioEmail: string;
  calLink: string | null;
  bare?: boolean;
}) {
  const set = <K extends keyof Brief>(k: K, v: Brief[K]) => setBrief((b) => ({ ...b, [k]: v || undefined }));
  const [currency, setCurrency] = useBudgetCurrency();
  const [mode, setMode] = useState<"idle" | "send" | "email">("idle");
  const [status, setStatus] = useState<string | null>(null);
  const field =
    "w-full rounded-[12px] border border-rule bg-bg px-3 py-2 text-small text-fg focus:border-focus focus:outline-none";
  const text = (k: keyof Brief, rows = 1) => (
    <label key={k} className="flex flex-col gap-1">
      <span className="label-mono text-muted">{BRIEF_LABELS[k]}</span>
      {rows > 1 ? (
        <textarea
          rows={rows}
          value={(brief[k] as string) ?? ""}
          onChange={(e) => set(k, e.target.value as never)}
          className={field}
        />
      ) : (
        <input
          value={(brief[k] as string) ?? ""}
          onChange={(e) => set(k, e.target.value as never)}
          className={field}
        />
      )}
    </label>
  );
  const select = (k: "stage" | "budget" | "timeline", options: readonly string[]) => (
    <label key={k} className="flex flex-col gap-1">
      <span className="label-mono text-muted">{BRIEF_LABELS[k]}</span>
      <select
        value={brief[k] ?? ""}
        onChange={(e) => set(k, (e.target.value || undefined) as never)}
        className={field}
      >
        <option value="">Not yet</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("Sending…");
    if (mode === "email") {
      const r = await fetch("/api/ai/brief/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: f.get("email"), brief }),
      }).catch(() => null);
      const d = (await r?.json().catch(() => null)) as { error?: string } | null;
      setStatus(r?.ok ? "Sent. Check your inbox." : (d?.error ?? "Couldn't send right now."));
      return;
    }
    const r = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source: "brief-builder",
        name: f.get("name"),
        email: f.get("email"),
        company: brief.company,
        service: brief.services?.join(", "),
        budget: brief.budget,
        timeline: brief.timeline,
        message: brief.summary || brief.goals || "Brief made with Signal (see structured brief).",
        brief,
        consent: f.get("consent") === "on",
      }),
    }).catch(() => null);
    const d = (await r?.json().catch(() => null)) as {
      error?: string;
      fields?: Record<string, string>;
    } | null;
    if (r?.ok) track("cta_start_project", { via: "brief-builder" });
    setStatus(
      r?.ok
        ? "Sent. A strategist will reply within one working day."
        : d?.fields
          ? Object.values(d.fields)[0]
          : (d?.error ?? `Couldn't send. Email ${studioEmail} instead.`),
    );
  };

  return (
    <div className={cn("flex flex-col gap-5", !bare && "rounded-card border border-rule p-6")}>
      {!bare && (
        <div className="flex items-center justify-between">
          <h2 className="text-h3">Your brief</h2>
          <span
            className={cn(
              "rounded-pill px-3 py-1 label-mono",
              complete ? "bg-signal text-paper" : "bg-fg/10 text-fg",
            )}
          >
            {complete ? "Ready" : "Filling in"}
          </span>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {text("company")}
        {select("stage", STAGES)}
      </div>
      {text("goals", 3)}
      {text("audience", 2)}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 label-mono text-muted">Services</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICE_ENUM.map((s) => {
            const on = brief.services?.includes(s) ?? false;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  set(
                    "services",
                    on ? brief.services!.filter((x) => x !== s) : [...(brief.services ?? []), s],
                  )
                }
                className={cn(
                  "min-h-11 pressable rounded-pill border px-3 text-small",
                  on ? "border-transparent bg-fg text-bg" : "border-rule",
                )}
              >
                {SERVICE_LABEL[s]}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          {select("budget", budgetsFor(currencyOf(brief.budget) ?? currency))}
          <CurrencyToggle
            value={currencyOf(brief.budget) ?? currency}
            onChange={(c) => {
              setCurrency(c);
              if (currencyOf(brief.budget) && currencyOf(brief.budget) !== c) set("budget", undefined as never);
            }}
            className="self-start"
          />
        </div>
        {select("timeline", TIMELINES)}
      </div>
      {text("references", 2)}
      {text("physicalProducts", 2)}
      {(brief.giftQuantity || brief.giftBudgetPerItem || brief.deliveryDate) && (
        <div className="grid gap-3 sm:grid-cols-3">
          {text("giftQuantity")}
          {text("giftBudgetPerItem")}
          {text("deliveryDate")}
        </div>
      )}
      {(brief.summary || complete) && text("summary", 4)}
      {(brief.roughTimeline || complete) && text("roughTimeline")}

      <div className="flex flex-col gap-3 border-t border-rule pt-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("send")}
            className="h-12 pressable rounded-pill bg-fg px-5 text-small font-medium text-bg"
          >
            Send to Beazyn
          </button>
          {calLink && (
            <a
              href={calLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("call_booked", { via: "brief" })}
              className="inline-flex h-12 pressable items-center rounded-pill border border-rule px-5 text-small"
            >
              Book a call ↗
            </a>
          )}
          <button
            type="button"
            onClick={() => setMode("email")}
            className="h-12 pressable rounded-pill border border-rule px-5 text-small"
          >
            Email me this brief
          </button>
        </div>
        {mode !== "idle" && (
          <form onSubmit={submit} className="flex flex-col gap-3">
            {mode === "send" && (
              <input
                name="name"
                required
                autoComplete="name"
                placeholder="Your name"
                aria-label="Your name"
                className={field}
              />
            )}
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
              aria-label="Email"
              className={field}
            />
            {mode === "send" && (
              <label className="flex items-start gap-2 text-small text-muted">
                <input type="checkbox" name="consent" required className="mt-0.5 size-5" /> I agree Beazyn can
                store this brief to reply to me.
              </label>
            )}
            <button type="submit" className="h-12 pressable rounded-pill px-5 text-small border-signal">
              {mode === "send" ? "Send brief" : "Email it to me"}
            </button>
            {status && (
              <p role="status" className="text-small">
                {status}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
