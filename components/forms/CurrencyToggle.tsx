"use client";

import { useEffect, useState } from "react";
import type { Currency } from "@/lib/leads";
import { cn } from "@/lib/utils/cn";

/** Naira for visitors in Nigeria, dollars for everyone else, until they choose. */
export function useBudgetCurrency(): [Currency, (c: Currency) => void] {
  const [currency, setCurrency] = useState<Currency>("NGN");
  useEffect(() => {
    const saved = sessionStorage.getItem("bz-currency") as Currency | null;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    const guess: Currency = saved ?? (tz === "Africa/Lagos" ? "NGN" : "USD");
    queueMicrotask(() => setCurrency(guess));
    // Every budget field on the page follows the same choice.
    const on = (e: Event) => setCurrency((e as CustomEvent<Currency>).detail);
    window.addEventListener("bz-currency", on);
    return () => window.removeEventListener("bz-currency", on);
  }, []);
  const choose = (c: Currency) => {
    sessionStorage.setItem("bz-currency", c);
    window.dispatchEvent(new CustomEvent("bz-currency", { detail: c }));
  };
  return [currency, choose];
}

/** A small ₦ / $ switch for budget fields. */
export function CurrencyToggle({
  value,
  onChange,
  className,
}: {
  value: Currency;
  onChange: (c: Currency) => void;
  className?: string;
}) {
  return (
    <span role="group" aria-label="Budget currency" className={cn("inline-flex rounded-pill border border-rule p-0.5", className)}>
      {(
        [
          ["NGN", "₦ Naira"],
          ["USD", "$ Dollar"],
        ] as const
      ).map(([c, label]) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          onClick={() => onChange(c)}
          className={cn(
            "rounded-pill px-3 py-1 text-small transition-colors",
            value === c ? "bg-fg text-bg" : "text-muted hover:text-fg",
          )}
        >
          {label}
        </button>
      ))}
    </span>
  );
}
