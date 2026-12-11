"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { Dock } from "@/components/os/Dock";
import { Segmented } from "@/components/os/Segmented";
import { Sheet } from "@/components/os/Sheet";
import { SignalOrb } from "@/components/os/SignalOrb";

const disciplines = ["Brand", "Web", "App", "AI", "Campaign", "Merch"] as const;

export function ChipDemo() {
  const [active, setActive] = useState<string[]>(["Brand"]);
  const toggle = (d: string) => setActive((a) => (a.includes(d) ? a.filter((x) => x !== d) : [...a, d]));
  return (
    <div className="-mx-(--margin) scrollbar-none flex snap-x gap-2 overflow-x-auto px-(--margin) md:mx-0 md:flex-wrap md:px-0">
      {disciplines.map((d) => (
        <Chip key={d} selected={active.includes(d)} onClick={() => toggle(d)} className="snap-start">
          {d}
        </Chip>
      ))}
    </div>
  );
}

export function SegmentedDemo() {
  const [view, setView] = useState<"grid" | "list">("grid");
  return (
    <div className="flex flex-col items-start gap-3">
      <Segmented
        label="Work view"
        options={[
          { value: "grid", label: "Grid" },
          { value: "list", label: "List" },
        ]}
        value={view}
        onChange={setView}
        className="w-56"
      />
      <p className="text-small text-muted" aria-live="polite">
        Showing work as a {view}.
      </p>
    </div>
  );
}

export function SheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Dock onAsk={() => setOpen(true)} className="w-full max-w-sm" />
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Ask Signal"
        description="Signal is the Beazyn studio AI. It answers from our own work and hands you to a human whenever you want."
      >
        <ul className="flex flex-wrap gap-2">
          {[
            "What do you do?",
            "Show me fintech work",
            "How much does a brand identity cost?",
            "Can you also print our merch?",
          ].map((q) => (
            <li key={q}>
              <span className="inline-flex min-h-11 items-center rounded-pill border border-rule px-4 text-small">
                {q}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-small text-muted">Preview only. The live concierge ships in Phase 7.</p>
        <div className="mt-6">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Talk to a human instead
          </Button>
        </div>
      </Sheet>
    </>
  );
}

export function OrbDemo() {
  return (
    <div className="flex flex-wrap items-center gap-10">
      {(["idle", "listening", "answering"] as const).map((s) => (
        <figure key={s} className="flex flex-col items-center gap-3">
          <SignalOrb state={s} size={56} />
          <figcaption className="label-mono text-muted">{s}</figcaption>
        </figure>
      ))}
    </div>
  );
}
