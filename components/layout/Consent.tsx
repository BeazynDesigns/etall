"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";

/**
 * Privacy-first consent (brief §11): non-essential analytics stay off until the visitor
 * says yes. Declining is one tap, same as accepting. PostHog loads only after consent.
 */
const KEY = "beazyn-consent-v1";
type Choice = "granted" | "denied" | null;

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener("beazyn-consent", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("beazyn-consent", cb);
  };
};
const read = (): Choice => (localStorage.getItem(KEY) as Choice) ?? null;

const Ctx = createContext<{ reopen: () => void }>({ reopen: () => {} });
export const useConsent = () => useContext(Ctx);

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const choice = useSyncExternalStore(subscribe, read, () => "denied" as Choice);
  const [forced, setForced] = useState(false);
  const set = (c: "granted" | "denied") => {
    localStorage.setItem(KEY, c);
    document.cookie = `${KEY}=${c}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax; secure`;
    window.dispatchEvent(new Event("beazyn-consent"));
    setForced(false);
  };
  const reopen = useCallback(() => setForced(true), []);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (choice !== "granted" || !key) return;
    let cancelled = false;
    import("posthog-js").then(({ default: posthog }) => {
      if (cancelled) return;
      posthog.init(key, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com",
        person_profiles: "identified_only",
        capture_pageview: "history_change",
        session_recording: { maskAllInputs: true, maskTextSelector: "[data-private]" },
      });
      (window as unknown as { posthog: typeof posthog }).posthog = posthog;
    });
    return () => {
      cancelled = true;
    };
  }, [choice]);

  const show = forced || choice === null;
  return (
    <Ctx.Provider value={{ reopen }}>
      {children}
      {show && (
        <div
          role="dialog"
          aria-label="Cookie choices"
          className="fixed inset-x-3 bottom-[calc(var(--safe-bottom)+5.5rem)] z-[70] flex flex-col gap-3 rounded-card material p-4 shadow-dock md:inset-x-auto md:right-6 md:bottom-24 md:max-w-md md:p-5"
        >
          <p className="text-small">
            We use privacy-friendly analytics to see what&apos;s useful, only if you say yes.{" "}
            <Link href="/legal/cookies" className="underline">
              Cookie policy
            </Link>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => set("granted")}
              className="h-11 flex-1 pressable rounded-pill bg-fg px-4 text-small text-bg"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => set("denied")}
              className="h-11 flex-1 pressable rounded-pill border border-rule px-4 text-small"
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  const { reopen } = useConsent();
  return (
    <button type="button" onClick={reopen} className={className}>
      Cookie settings
    </button>
  );
}
