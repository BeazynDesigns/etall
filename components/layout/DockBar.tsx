"use client";

import { Dock } from "@/components/os/Dock";
import { SignalOrb } from "@/components/os/SignalOrb";
import { usePathname } from "next/navigation";
import { useScrollDirection } from "@/lib/hooks/useScrollDirection";
import { cn } from "@/lib/utils/cn";
import { useSignal } from "./SignalProvider";

/** Where the assistant is offered on screen. Elsewhere it stays one keystroke away (⌘K / Ctrl+K). */
const ASK_PAGES = ["/contact", "/start"];

/**
 * Phones: "Start a project" in the thumb zone, hides on scroll down; on the contact and start pages
 * it also offers Ask Signal. Desktop: an Ask Signal pill on those two pages only.
 */
export function DockBar() {
  const { open, isOpen } = useSignal();
  const { direction } = useScrollDirection({ threshold: 200 });
  const hidden = direction === "down" || isOpen;
  const pathname = usePathname();
  const ask = ASK_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  return (
    <>
      <div
        data-hidden={hidden || undefined}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(var(--safe-bottom)+0.75rem)] transition-transform duration-500 ease-out-expo md:hidden",
          "data-[hidden]:translate-y-[140%]",
        )}
      >
        <Dock onAsk={ask ? open : undefined} />
      </div>
      {ask && (
      <button
        type="button"
        onClick={open}
        data-hidden={isOpen || undefined}
        className="fixed right-6 bottom-6 z-40 hidden h-14 pressable items-center gap-3 rounded-pill material pr-5 pl-3 text-small font-medium shadow-dock transition-[opacity,transform] duration-500 ease-out-expo data-[hidden]:pointer-events-none data-[hidden]:opacity-0 md:flex"
      >
        <SignalOrb size={32} />
        Ask Signal
        <kbd className="rounded-[6px] border border-rule px-1.5 py-0.5 label-mono text-fg">⌘K</kbd>
      </button>
      )}
    </>
  );
}
