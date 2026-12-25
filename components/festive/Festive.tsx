"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { countdownTarget, getSeason, type Season } from "@/lib/season";

// The effects only download while a season is on.
const FestiveLayer = dynamic(() => import("./FestiveLayer"), { ssr: false });

type State = { season: Season | null; target: number | null };

/**
 * Seasonal switch. Marks <html data-festive="christmas|newyear"> (the logo's Santa hat keys off
 * it) and loads the season's layer. Re-checks the clock every second, so a page left open runs
 * the countdown in the last minute of the year and flips to New Year on the stroke of midnight,
 * and everything goes quiet after 10 January. Out of season it renders nothing.
 */
export function Festive() {
  const [state, setState] = useState<State>({ season: null, target: null });
  const [rang, setRang] = useState(0);
  const struck = useRef(false);

  useEffect(() => {
    const check = () => {
      const now = new Date();
      const season = struck.current ? "newyear" : getSeason(now);
      const target = struck.current ? null : countdownTarget(now);
      if (season) document.documentElement.dataset.festive = season;
      else delete document.documentElement.dataset.festive;
      setState((s) => (s.season === season && s.target === target ? s : { season, target }));
    };
    check();
    const id = setInterval(check, 1000);
    return () => {
      clearInterval(id);
      delete document.documentElement.dataset.festive;
    };
  }, []);

  const onZero = useCallback(() => {
    struck.current = true;
    sessionStorage.setItem("bz-ny-seen", "1"); // the live show stands in for the visit's show
    document.documentElement.dataset.festive = "newyear";
    setState({ season: "newyear", target: null });
    setRang((n) => n + 1);
  }, []);

  if (!state.season) return null;
  return <FestiveLayer season={state.season} countdownTo={state.target} rang={rang} onZero={onZero} />;
}
