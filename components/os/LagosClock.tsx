"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/lib/site";

const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: site.timeZone,
  hour: "numeric",
  minute: "2-digit",
});

function subscribe(cb: () => void) {
  // Tick on the minute boundary, then every minute.
  let interval: ReturnType<typeof setInterval> | undefined;
  const timeout = setTimeout(
    () => {
      cb();
      interval = setInterval(cb, 60_000);
    },
    60_000 - (Date.now() % 60_000),
  );
  return () => {
    clearTimeout(timeout);
    if (interval) clearInterval(interval);
  };
}

const getSnapshot = () => fmt.format(Date.now()).replace(" ", " ").toLowerCase();

/** Live Lagos time. Server renders nothing time-dependent (keeps the shell static). */
export function LagosClock({ prefix = "Lagos", className }: { prefix?: string; className?: string }) {
  const time = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return (
    <span className={className}>
      {prefix}
      {time && (
        <>
          {" "}
          <time suppressHydrationWarning>{time}</time>
        </>
      )}
    </span>
  );
}
