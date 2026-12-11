"use client";

import Link from "next/link";
import { tick } from "@/lib/utils/haptics";
import { cn } from "@/lib/utils/cn";
import { SignalOrb } from "./SignalOrb";

/**
 * Mobile dock (thumb zone): the two actions that matter, Start a project + Ask Signal.
 * Desktop twin: floating CTA + orb bottom-right. Phase 3 wires hide-on-scroll and the AI panel.
 */
export function Dock({ onAsk, className }: { onAsk?: () => void; className?: string }) {
  return (
    <nav
      aria-label="Quick actions"
      className={cn("flex items-center gap-1.5 rounded-pill material p-1.5 shadow-dock", className)}
    >
      <Link
        href="/start"
        onClick={() => tick()}
        className="flex h-12 flex-1 pressable items-center justify-center gap-2 rounded-pill bg-fg px-5 text-small font-medium text-bg"
      >
        Start a project
      </Link>
      <button
        type="button"
        onClick={() => {
          tick();
          onAsk?.();
        }}
        className="flex h-12 pressable items-center gap-2.5 rounded-pill pr-4 pl-3 text-small font-medium text-fg hover:bg-fg/10"
      >
        <SignalOrb size={24} />
        Ask Signal
      </button>
    </nav>
  );
}
