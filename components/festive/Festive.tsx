"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { isFestive } from "@/lib/season";

// The effects only download during the season.
const FestiveLayer = dynamic(() => import("./FestiveLayer"), { ssr: false });

/**
 * Seasonal switch. In season it marks <html data-festive> (the logo's Santa hat keys off it) and
 * loads the snow, the sleigh and the snow toggle. Out of season it renders nothing at all.
 */
export function Festive() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const yes = isFestive();
    if (yes) document.documentElement.dataset.festive = "";
    queueMicrotask(() => setOn(yes));
    return () => {
      delete document.documentElement.dataset.festive;
    };
  }, []);

  return on ? <FestiveLayer /> : null;
}
