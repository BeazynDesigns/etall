"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Sheet } from "@/components/os/Sheet";
import { SignalPanel } from "@/components/ai/SignalPanel";

type Contact = { email: string; phone?: { display: string; href: string }; whatsappHref?: string | null };
type SignalCtx = { open: () => void; close: () => void; isOpen: boolean };

const Ctx = createContext<SignalCtx | null>(null);

export function useSignal() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSignal must be used inside <SignalProvider>");
  return ctx;
}

/**
 * One "Ask Signal" sheet for the whole site, opened from the nav, menu, dock or ⌘K / Ctrl+K (Esc closes).
 */
export function SignalProvider({ contact, children }: { contact: Contact; children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true); // Esc closes (native dialog)
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <Sheet
        open={isOpen}
        onClose={close}
        title="Ask Signal"
        description="The Beazyn studio assistant. Search the site, ask anything, or talk to a person."
      >
        <SignalPanel open={isOpen} onClose={close} contact={contact} />
      </Sheet>
    </Ctx.Provider>
  );
}
