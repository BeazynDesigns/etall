/**
 * Seasonal moments, by the clock in Lagos (UTC+1 all year, no daylight saving):
 * - "christmas": 1 to 31 December. Snow, Santa's sleigh and a hat on the logo.
 * - "newyear": from 00:00 on 1 January to the end of 10 January. Fireworks and gold glitter.
 * In the last minute of 31 December the site counts down, and on the stroke of midnight it goes
 * straight into the New Year show for anyone on the page.
 *
 * Checked in the browser (pages are statically rendered), so it all turns on and off without a
 * deploy and comes back by itself next year.
 *
 * Preview any day with ?festive=christmas, ?festive=newyear, ?festive=countdown (a 15 second run
 * up to midnight) or ?festive=off. It sticks for the tab; ?festive=auto goes back to the real date.
 */
export type Season = "christmas" | "newyear";

const PREVIEW_KEY = "bz-festive-preview";
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

/** Year, month (1-12) and day on the calendar in Lagos. */
export function lagosDate(now: Date = new Date()) {
  const t = new Date(now.getTime() + LAGOS_OFFSET_MS);
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}

/** The instant the coming 1 January starts in Lagos. */
export function nextNewYear(now: Date = new Date()): number {
  return Date.UTC(lagosDate(now).year + 1, 0, 1) - LAGOS_OFFSET_MS;
}

/** The year being welcomed: next year in December, this year in January. */
export function newYearNumber(now: Date = new Date()): number {
  const { year, month } = lagosDate(now);
  return month === 12 ? year + 1 : year;
}

type Preview = Season | "off" | null;

function query(): string | null {
  return typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("festive");
}

function preview(): Preview {
  if (typeof window === "undefined") return null;
  const q = query();
  if (q === "auto") sessionStorage.removeItem(PREVIEW_KEY);
  else if (q === "on") sessionStorage.setItem(PREVIEW_KEY, "christmas");
  else if (q === "christmas" || q === "newyear" || q === "off") sessionStorage.setItem(PREVIEW_KEY, q);
  return (sessionStorage.getItem(PREVIEW_KEY) as Preview) ?? null;
}

/** Which seasonal moment is on now, if any. */
export function getSeason(now: Date = new Date()): Season | null {
  if (query() === "countdown") return "christmas";
  const p = preview();
  if (p === "off") return null;
  if (p) return p;
  const { month, day } = lagosDate(now);
  if (month === 12) return "christmas";
  if (month === 1 && day <= 10) return "newyear";
  return null;
}

/**
 * The instant to count down to, while the countdown is due: the last minute of 31 December, or
 * the ?festive=countdown preview. Null otherwise.
 */
export function countdownTarget(now: Date = new Date()): number | null {
  if (query() === "countdown") {
    const w = window as Window & { __bzCountdown?: number };
    return (w.__bzCountdown ??= now.getTime() + 15_000);
  }
  if (preview()) return null;
  const target = nextNewYear(now);
  const left = target - now.getTime();
  return left > 0 && left <= 60_000 ? target : null;
}

/** Any seasonal moment on. */
export function isFestive(now: Date = new Date()): boolean {
  return getSeason(now) !== null;
}

/** The visitor turned a season's effects off (kept for that season). */
export const FESTIVE_OFF_KEY = "bz-festive-off";
export const offKey = (season: Season) => (season === "christmas" ? FESTIVE_OFF_KEY : "bz-festive-off-ny");
