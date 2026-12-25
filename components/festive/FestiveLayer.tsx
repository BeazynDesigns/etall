"use client";

import { useCallback, useEffect, useState } from "react";
import { newYearNumber, offKey, type Season } from "@/lib/season";
import { cn } from "@/lib/utils/cn";
import { NewYearCountdown, NewYearShow, NewYearSky, SHOW_MS } from "./NewYear";
import { Sleigh } from "./Sleigh";
import { Snow } from "./Snow";

const COPY = {
  christmas: { greet: "Season’s greetings from Beazyn", on: "Let it snow", off: "Stop the snow" },
  newyear: { greet: "Happy New Year from Beazyn", on: "Bring back the fireworks", off: "Stop the fireworks" },
} as const;

/**
 * The seasonal layer. Christmas: light snowfall and Santa's sleigh once a visit. New Year: a
 * full-screen midnight show once a visit (and live at midnight for anyone on the page), then
 * fireworks now and then over a fall of gold glitter. A button turns each season off, remembered
 * for that season. Nothing takes the pointer; canvases pause in a hidden tab; reduced motion and
 * Save-Data get the greeting only.
 */
export default function FestiveLayer({
  season,
  countdownTo,
  rang,
  onZero,
}: {
  season: Season;
  countdownTo: number | null;
  /** Ticks up when midnight strikes while the page is open. */
  rang: number;
  onZero: () => void;
}) {
  const [off, setOff] = useState<boolean | null>(null);
  const [calm, setCalm] = useState(false);
  const [greet, setGreet] = useState(false);
  const [flight, setFlight] = useState(0);
  const [show, setShow] = useState(0);
  const [showing, setShowing] = useState(false);
  const [salvo, setSalvo] = useState(0);
  const year = newYearNumber();

  const runShow = useCallback(() => {
    setShow((n) => n + 1);
    setShowing(true);
  }, []);

  // Once a visit: the greeting and the sleigh, or the midnight show.
  useEffect(() => {
    const isOff = localStorage.getItem(offKey(season)) === "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    queueMicrotask(() => {
      setOff(isOff);
      setCalm(reduce || !!saveData);
    });
    if (isOff) return;
    const seenKey = season === "christmas" ? "bz-festive-seen" : "bz-ny-seen";
    if (sessionStorage.getItem(seenKey)) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
    if (reduce || saveData) {
      at(1500, () => {
        sessionStorage.setItem(seenKey, "1");
        setGreet(true);
      });
      at(6500, () => setGreet(false));
    } else if (season === "christmas") {
      at(2200, () => setGreet(true));
      at(3800, () => {
        sessionStorage.setItem(seenKey, "1");
        setFlight((n) => n + 1);
      });
      at(7600, () => setGreet(false));
    } else {
      at(1100, () => {
        sessionStorage.setItem(seenKey, "1");
        runShow();
      });
      at(1100 + SHOW_MS + 300, () => setGreet(true));
      at(1100 + SHOW_MS + 4800, () => setGreet(false));
    }
    return () => timers.forEach(clearTimeout);
  }, [season, runShow]);

  // Midnight, live: straight into the show.
  useEffect(() => {
    if (!rang || calm) return;
    const timers = [
      setTimeout(runShow, 0),
      setTimeout(() => setGreet(true), SHOW_MS + 300),
      setTimeout(() => setGreet(false), SHOW_MS + 4800),
    ];
    return () => timers.forEach(clearTimeout);
  }, [rang, calm, runShow]);

  const toggle = () => {
    const next = !off;
    setOff(next);
    localStorage.setItem(offKey(season), next ? "1" : "0");
    if (!next && !calm) {
      setGreet(true);
      if (season === "christmas") setFlight((n) => n + 1);
      else setTimeout(() => setSalvo((n) => n + 1), 400);
      setTimeout(() => setGreet(false), 4200);
    } else setGreet(false);
  };

  if (off === null) return null;
  const copy = COPY[season];
  const live = !off && !calm;
  return (
    <>
      {live && season === "christmas" && <Snow />}
      {live && season === "christmas" && flight > 0 && <Sleigh key={flight} />}
      {live && season === "newyear" && <NewYearSky show={show} salvo={salvo} />}
      {live && season === "newyear" && showing && (
        <NewYearShow key={show} year={year} onDone={() => setShowing(false)} />
      )}
      {countdownTo !== null && <NewYearCountdown target={countdownTo} year={newYearNumber()} onZero={onZero} />}
      <div
        className={cn(
          "fixed right-3 bottom-[calc(var(--safe-bottom)+5.75rem)] z-40 flex items-center gap-2",
          "md:right-6 md:bottom-[5.5rem]",
        )}
      >
        <p
          aria-live="polite"
          className={cn(
            "pointer-events-none rounded-pill material px-4 py-2.5 text-small font-medium whitespace-nowrap shadow-dock",
            "transition-[opacity,translate] duration-500 ease-out-expo",
            greet ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0",
          )}
        >
          {greet && !off ? copy.greet : ""}
        </p>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={!off}
          aria-label={off ? "Turn the festive effects on" : "Turn the festive effects off"}
          title={off ? copy.on : copy.off}
          className="group relative grid size-11 pressable place-items-center rounded-full material shadow-dock"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn(
              "size-5 transition-[rotate,scale,opacity] duration-700 ease-out-expo",
              season === "christmas" ? "group-hover:rotate-60" : "group-hover:scale-115 group-hover:rotate-45",
              off && "opacity-40",
            )}
            fill="none"
            stroke={off ? "currentColor" : "url(#bz-flake)"}
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <defs>
              <linearGradient id="bz-flake" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FCAA1D" />
                <stop offset=".6" stopColor="#D51F76" />
                <stop offset="1" stopColor="#A7028A" />
              </linearGradient>
            </defs>
            {season === "christmas" ? (
              <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2M3.6 10.4l3.3-.9-.8-3.3M20.4 13.6l-3.3.9.8 3.3M3.6 13.6l3.3.9-.8 3.3M20.4 10.4l-3.3-.9.8-3.3" />
            ) : (
              <path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M5.3 5.3l3.5 3.5M15.2 15.2l3.5 3.5M18.7 5.3l-3.5 3.5M8.8 15.2l-3.5 3.5M12 10.6v2.8M10.6 12h2.8" />
            )}
          </svg>
          {off && <span aria-hidden="true" className="absolute h-px w-6 rotate-45 bg-current opacity-50" />}
        </button>
      </div>
    </>
  );
}
