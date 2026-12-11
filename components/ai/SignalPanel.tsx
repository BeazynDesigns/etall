"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { SignalOrb, type OrbState } from "@/components/os/SignalOrb";
import type { Card } from "@/lib/ai/protocol";
import { track } from "@/lib/analytics/track";
import { START_HREF } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { SignalCard } from "./Cards";
import { CONSENT_KEY, sessionId, streamSignal } from "./stream";

type Msg = { role: "user" | "assistant"; content: string; cards: Card[] };
type Contact = { email: string; phone?: { display: string; href: string }; whatsappHref?: string | null };
type Hit = { title: string; url: string; kind: string };

const STARTERS = [
  "What do you do?",
  "Show me fintech work",
  "How much does a brand identity cost?",
  "Can you also print our merch?",
];

const noop = () => () => {};
const hasSpeech = () => {
  const W = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return Boolean(W.SpeechRecognition || W.webkitSpeechRecognition);
};
const subscribeStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

type SpeechRec = {
  start: () => void;
  stop: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  interimResults: boolean;
  lang: string;
};

/**
 * Signal (brief §6.1): command palette + studio concierge in one panel.
 * Typing searches the site instantly; "Ask Signal" sends it as a question.
 */
export function SignalPanel({
  open,
  onClose,
  contact,
}: {
  open: boolean;
  onClose: () => void;
  contact: Contact;
}) {
  const pathname = usePathname();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState<string | null>(null);
  const consented = useSyncExternalStore(
    subscribeStorage,
    () => localStorage.getItem(CONSENT_KEY) === "1",
    () => false,
  );
  const [pending, setPending] = useState<string | null>(null);
  const [showHuman, setShowHuman] = useState(false);
  const [listening, setListening] = useState(false);
  const rec = useRef<SpeechRec | null>(null);
  const voice = useSyncExternalStore(noop, hasSpeech, () => false);

  useEffect(() => {
    if (!open) return;
    track("ai_open", { page: pathname });
    const t = setTimeout(() => input.current?.focus(), 350);
    return () => clearTimeout(t);
  }, [open, pathname]);

  // Instant site search while the visitor types (before a conversation starts).
  useEffect(() => {
    if (msgs.length || q.trim().length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      const res = await fetch(`/api/ai/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal }).catch(
        () => null,
      );
      const data = (await res?.json().catch(() => null)) as { results?: Hit[] } | null;
      setHits(data?.results ?? []);
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, msgs.length]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || busy) return;
      if (!consented) {
        setPending(content);
        return;
      }
      setQ("");
      setHits([]);
      setFallback(null);
      const next: Msg[] = [
        ...msgs,
        { role: "user", content, cards: [] },
        { role: "assistant", content: "", cards: [] },
      ];
      setMsgs(next);
      setBusy(true);
      track("ai_message", { page: pathname, turn: next.length / 2 });
      abort.current = new AbortController();
      const err = await streamSignal(
        "/api/ai/chat",
        {
          messages: next.slice(0, -1).map(({ role, content }) => ({ role, content })),
          page: pathname,
          session: sessionId(),
          consent: true,
        },
        (e) => {
          setMsgs((m) => {
            const copy = [...m];
            const last = { ...copy[copy.length - 1] };
            if (e.t === "text") last.content += e.d;
            else if (e.t === "card") last.cards = [...last.cards, e.card];
            else if (e.t === "error") last.content += `${last.content ? "\n\n" : ""}${e.message}`;
            copy[copy.length - 1] = last;
            return copy;
          });
          if (e.t === "error" && e.fallback) setFallback(e.message);
        },
        abort.current.signal,
      );
      if (err) {
        setMsgs((m) => m.slice(0, -1));
        setFallback(err.error);
      }
      setBusy(false);
    },
    [busy, consented, msgs, pathname],
  );

  const acceptConsent = () => {
    localStorage.setItem(CONSENT_KEY, "1");
    window.dispatchEvent(new StorageEvent("storage", { key: CONSENT_KEY }));
    const p = pending;
    setPending(null);
    if (p) setTimeout(() => sendRef.current(p), 0);
  };
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  const toggleVoice = () => {
    const W = window as unknown as {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return;
    if (listening) {
      rec.current?.stop();
      return;
    }
    const r = new Ctor();
    r.lang = "en-US";
    r.interimResults = true;
    r.onresult = (e) =>
      setQ(
        Array.from(e.results)
          .map((x) => x[0].transcript)
          .join(""),
      );
    r.onend = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  };

  const visibleHits = msgs.length || q.trim().length < 2 ? [] : hits;
  const orb: OrbState = listening ? "listening" : busy ? "answering" : "idle";
  const latestAssistant = msgs.findLastIndex((m) => m.role === "assistant");

  return (
    <div className="flex h-full flex-col gap-4">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          void send(q);
        }}
        className="flex items-center gap-2 rounded-pill border border-rule bg-bg p-1.5 pl-4 focus-within:border-focus"
      >
        <SignalOrb size={22} state={orb} />
        <label htmlFor={inputId} className="sr-only">
          Ask Signal or search the site
        </label>
        <input
          ref={input}
          id={inputId}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={1000}
          autoComplete="off"
          placeholder={msgs.length ? "Ask a follow-up…" : "Ask Signal, or search the site…"}
          className="h-11 min-w-0 flex-1 bg-transparent text-body text-fg placeholder:text-muted focus:outline-none"
        />
        {voice && (
          <button
            type="button"
            onClick={toggleVoice}
            aria-pressed={listening}
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-pill",
              listening ? "bg-signal text-paper" : "hover:bg-fg/10",
            )}
          >
            <span className="sr-only">{listening ? "Stop listening" : "Speak your question"}</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                d="M8 1.5a2 2 0 0 0-2 2v4a2 2 0 0 0 4 0v-4a2 2 0 0 0-2-2ZM4 7.5a4 4 0 0 0 8 0M8 11.5v3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
        <button
          type="submit"
          disabled={busy || !q.trim()}
          className="h-11 shrink-0 pressable rounded-pill bg-fg px-4 text-small font-medium text-bg disabled:opacity-40"
        >
          Ask
        </button>
      </form>

      {pending && (
        <div
          role="dialog"
          aria-label="Before you chat"
          className="flex flex-col gap-3 rounded-card bg-fg/[0.06] p-4 text-small"
        >
          <p>
            Signal is an AI assistant. Your messages go to our AI provider to generate replies and are kept
            anonymised for up to 30 days. Please don&apos;t share sensitive information.{" "}
            <Link href="/legal/privacy" className="underline" onClick={onClose}>
              Privacy policy
            </Link>
            .
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={acceptConsent}
              className="h-11 pressable rounded-pill bg-fg px-5 text-bg"
            >
              OK, continue
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="h-11 pressable rounded-pill border border-rule px-5"
            >
              Not now
            </button>
          </div>
        </div>
      )}

      <div ref={log} className="-mx-1 flex flex-1 flex-col gap-5 overflow-y-auto px-1" data-lenis-prevent>
        {!msgs.length && (
          <>
            {visibleHits.length > 0 ? (
              <ul aria-label="Search results" className="flex flex-col">
                <li>
                  <button
                    type="button"
                    onClick={() => void send(q)}
                    className="flex w-full items-center gap-3 rounded-[12px] px-3 py-3 text-left hover:bg-fg/[0.06]"
                  >
                    <SignalOrb size={16} /> <span>Ask Signal: “{q}”</span>
                  </button>
                </li>
                {visibleHits.map((h) => (
                  <li key={h.url}>
                    <Link
                      href={h.url}
                      onClick={onClose}
                      className="flex items-baseline justify-between gap-3 rounded-[12px] px-3 py-3 hover:bg-fg/[0.06]"
                    >
                      <span>{h.title}</span>
                      <span className="label-mono text-muted">{h.kind}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="flex flex-wrap gap-2" aria-label="Suggested questions">
                {STARTERS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => void send(s)}
                      className="min-h-11 pressable rounded-pill border border-rule px-4 text-small hover:border-fg"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <div aria-live="polite" aria-busy={busy} className="flex flex-col gap-5">
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <p
                key={i}
                className="ml-auto max-w-[85%] rounded-[18px] rounded-br-[6px] bg-fg px-4 py-2.5 text-body text-bg"
              >
                {m.content}
              </p>
            ) : (
              <div key={i} className="flex max-w-[95%] flex-col gap-3">
                {m.content ? (
                  <p className="text-body whitespace-pre-wrap">{m.content}</p>
                ) : (
                  i === latestAssistant &&
                  busy && <p className="label-mono text-muted">Signal is thinking…</p>
                )}
                {m.cards.map((c, j) => (
                  <SignalCard key={j} card={c} onNavigate={onClose} />
                ))}
              </div>
            ),
          )}
        </div>

        {fallback && (
          <div role="alert" className="flex flex-col gap-3 rounded-card border border-rule p-4">
            <p>{fallback} You can still reach the studio:</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={START_HREF}
                onClick={onClose}
                className="inline-flex h-11 pressable items-center rounded-pill bg-fg px-5 text-small text-bg"
              >
                Use the project form
              </Link>
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex h-11 pressable items-center rounded-pill border border-rule px-5 text-small"
              >
                {contact.email}
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-rule pt-3">
        <button
          type="button"
          onClick={() => setShowHuman((s) => !s)}
          aria-expanded={showHuman}
          className="w-fit label-mono text-muted hover:text-fg"
        >
          Talk to a human {showHuman ? "−" : "+"}
        </button>
        {showHuman && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-small">
            <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
              {contact.email}
            </a>
            {contact.whatsappHref && (
              <a href={contact.whatsappHref} className="underline underline-offset-4">
                WhatsApp
              </a>
            )}
            {contact.phone && (
              <a href={contact.phone.href} className="underline underline-offset-4">
                {contact.phone.display}
              </a>
            )}
          </div>
        )}
        <p className="text-small text-muted">
          Signal can make mistakes. A strategist confirms prices and timelines.
        </p>
      </div>
    </div>
  );
}
