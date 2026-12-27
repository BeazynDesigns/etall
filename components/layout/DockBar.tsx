"use client";

import { Dock } from "@/components/os/Dock";
import { SignalOrb } from "@/components/os/SignalOrb";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useScrollDirection } from "@/lib/hooks/useScrollDirection";
import { cn } from "@/lib/utils/cn";
import { useSignal } from "./SignalProvider";

/** Where the assistant is offered on screen. Elsewhere it stays one keystroke away (⌘K / Ctrl+K). */
const ASK_PAGES = ["/contact"];
/** Signal already runs inline here, and its composer sits where the dock would, so the dock stays out. */
const NO_DOCK = ["/start"];

/**
 * Phones: "Start a project" in the thumb zone, hides on scroll down; on the contact page it also
 * offers Ask Signal. Desktop: an Ask Signal pill on the contact page only. None of it on /start.
 * Both step aside while the footer is on screen, so they never sit over its text.
 */
export function DockBar() {
  const { open, isOpen } = useSignal();
  const { direction } = useScrollDirection({ threshold: 200 });
  const pathname = usePathname();
  const [atFooter, setAtFooter] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setAtFooter(e.isIntersecting), { rootMargin: "0px 0px -40px 0px" });
    io.observe(footer);
    return () => io.disconnect();
  }, [pathname]);
  const hidden = direction === "down" || isOpen || atFooter;
  const on = (pages: string[]) => pages.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const ask = on(ASK_PAGES);
  if (on(NO_DOCK)) return null;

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
          data-hidden={isOpen || atFooter || undefined}
          className="fixed right-6 bottom-6 z-40 hidden h-14 pressable items-center gap-3 rounded-pill material pr-5 pl-3 text-small font-medium shadow-dock transition-[opacity,transform] duration-500 ease-out-expo data-[hidden]:pointer-events-none data-[hidden]:translate-y-3 data-[hidden]:opacity-0 md:flex"
        >
          <SignalOrb size={32} />
          Ask Signal
          <kbd className="rounded-[6px] border border-rule px-1.5 py-0.5 label-mono text-fg">⌘K</kbd>
        </button>
      )}
    </>
  );
}
