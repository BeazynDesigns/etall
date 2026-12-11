"use client";

import Link from "next/link";
import type { Card } from "@/lib/ai/protocol";
import { track } from "@/lib/analytics/track";

/** Generative UI: real components Signal can put in the conversation (brief §6.1). */
export function SignalCard({ card, onNavigate }: { card: Card; onNavigate?: () => void }) {
  switch (card.kind) {
    case "work":
      return (
        <ul className="grid gap-2" aria-label="Relevant work">
          {card.items.map((w) => (
            <li key={w.slug}>
              <Link
                href={`/work/${w.slug}`}
                onClick={onNavigate}
                className="flex pressable flex-col gap-1 rounded-[16px] border border-rule p-4 hover:border-fg"
              >
                <span className="label-mono text-muted">{w.client}</span>
                <span className="text-body leading-snug">{w.title}</span>
                {w.result && <span className="text-small text-accent">{w.result}</span>}
              </Link>
            </li>
          ))}
        </ul>
      );
    case "service":
      return (
        <Link
          href={`/services/${card.slug}`}
          onClick={onNavigate}
          className="flex pressable flex-col gap-2 rounded-[16px] bg-fg/[0.06] p-4"
        >
          <span className="label-mono text-muted">Service</span>
          <span className="text-lead">{card.title}</span>
          <span className="text-small text-muted">{card.promise}</span>
          <span className="flex flex-wrap gap-x-4 text-small">
            {card.timeline && <span>{card.timeline}</span>}
            {card.price && <span>{card.price}</span>}
          </span>
        </Link>
      );
    case "book":
      return (
        <div className="flex flex-col gap-3 rounded-[16px] p-4 border-signal">
          <span className="text-body">Talk to a strategist</span>
          <div className="flex flex-wrap gap-2">
            {card.calLink && (
              <a
                href={card.calLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("call_booked", { via: "signal" })}
                className="inline-flex h-11 pressable items-center rounded-pill bg-fg px-5 text-small text-bg"
              >
                Book a call ↗
              </a>
            )}
            <a
              href={`mailto:${card.email}`}
              className="inline-flex h-11 pressable items-center rounded-pill border border-rule px-5 text-small"
            >
              {card.email}
            </a>
          </div>
        </div>
      );
    case "quote":
      return (
        <div className="flex flex-col gap-3 rounded-[16px] bg-beazify-mist p-4 text-beazify-ink">
          <span className="label-mono">Beazify estimate</span>
          <ul className="flex flex-col divide-y divide-beazify-ink/10">
            {card.items.map((i) => (
              <li key={i.url}>
                <a
                  href={i.url}
                  onClick={() => track("beazify_click", { from: "signal" })}
                  className="flex items-baseline justify-between gap-3 py-2 text-small"
                >
                  <span>{i.name}</span>
                  <span>
                    from <strong>{i.from}</strong> / {i.per} ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <span className="text-small text-beazify-ink/70">{card.note}</span>
        </div>
      );
    case "timeline":
      return (
        <ol className="flex flex-col gap-2 rounded-[16px] bg-fg/[0.06] p-4">
          {card.steps.map((s, i) => (
            <li key={s.title} className="flex items-baseline justify-between gap-3 text-small">
              <span>
                <span className="mr-2 label-mono text-muted">0{i + 1}</span>
                {s.title}
              </span>
              <span className="text-muted">{s.duration}</span>
            </li>
          ))}
          {card.total && <li className="pt-1 text-small text-muted">{card.total}</li>}
        </ol>
      );
    case "sources":
      return (
        <p className="flex flex-wrap items-center gap-2 text-small text-muted">
          <span className="label-mono">See:</span>
          {card.items.map((s) => (
            <Link
              key={s.url}
              href={s.url}
              onClick={onNavigate}
              className="rounded-pill border border-rule px-3 py-1 hover:border-fg hover:text-fg"
            >
              {s.title} →
            </Link>
          ))}
        </p>
      );
  }
}
