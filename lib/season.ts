/**
 * The festive season: 1 December to 10 January inclusive, by the calendar in Lagos. Checked in the
 * browser (pages are statically rendered), so the site goes back to normal on 11 January without a
 * deploy, and comes back by itself next December.
 *
 * Preview any day with ?festive=on (or turn it off with ?festive=off); it sticks for the tab.
 */
export function isFestive(now: Date = new Date()): boolean {
  if (typeof window !== "undefined") {
    const q = new URLSearchParams(window.location.search).get("festive");
    if (q === "on" || q === "off") sessionStorage.setItem("bz-festive-preview", q);
    const forced = sessionStorage.getItem("bz-festive-preview");
    if (forced) return forced === "on";
  }
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", month: "numeric", day: "numeric" })
    .formatToParts(now)
    .reduce<Record<string, number>>((o, p) => (p.type === "literal" ? o : { ...o, [p.type]: Number(p.value) }), {});
  return (parts.month === 12 && parts.day >= 1) || (parts.month === 1 && parts.day <= 10);
}

/** The visitor turned the effects off (kept for the season). */
export const FESTIVE_OFF_KEY = "bz-festive-off";
