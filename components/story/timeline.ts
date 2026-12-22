/**
 * The story's timeline, shared by the 3D scene and the copy. p = scroll progress 0..1.
 *   intro  0 → INTRO          the "+" (drawn on arrival)
 *   ch i   INTRO + i·CH → +CH camera moves in (0–.2), hand draws (.2–.62), sketch rises (.58–.92)
 *   outro  OUTRO → 1          hand ties the five back to the "+" (.05–.55), camera pulls back (.25–.85)
 */
export const CHAPTER_COUNT = 5;
const INTRO = 0.07;
const CH = 0.15;
const OUTRO = INTRO + CHAPTER_COUNT * CH; // .82
const OUT = 1 - OUTRO;

const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
const start = (i: number) => INTRO + i * CH;
const drawStart = (i: number) => start(i) + 0.2 * CH;
const drawEnd = (i: number) => start(i) + 0.62 * CH;
const OUTRO_DRAW: [number, number] = [OUTRO + 0.05 * OUT, OUTRO + 0.55 * OUT];

/** Index → scroll progress where that panel is fully in view (for the chapter rail). */
export const panelAt = (i: number) => (i < 0 ? 0 : i >= CHAPTER_COUNT ? 0.97 : start(i) + 0.4 * CH);

export function timeline(p: number) {
  const chapters = Array.from({ length: CHAPTER_COUNT }, (_, i) => ({
    draw: clamp01((p - drawStart(i)) / (drawEnd(i) - drawStart(i))),
    rise: clamp01((p - (start(i) + 0.58 * CH)) / (0.34 * CH)),
  }));
  const outro = { draw: clamp01((p - OUTRO_DRAW[0]) / (OUTRO_DRAW[1] - OUTRO_DRAW[0])) };

  // Camera: shot index -1 = the "+", 0..4 = chapters, 5 = the overview.
  let cam = { from: -1, to: -1, f: 0 };
  if (p >= OUTRO) {
    const u = (p - OUTRO) / OUT;
    cam = { from: CHAPTER_COUNT - 1, to: CHAPTER_COUNT, f: clamp01((u - 0.25) / 0.6) };
  } else if (p >= INTRO) {
    const i = Math.min(CHAPTER_COUNT - 1, Math.floor((p - INTRO) / CH));
    const u = (p - start(i)) / CH;
    cam = u < 0.2 ? { from: i - 1, to: i, f: u / 0.2 } : { from: i, to: i, f: 0 };
  }

  // Pen travel between drawing windows: from sketch a to sketch b (-1 = "+", 5 = outro, 6 = off).
  const windows: [number, number][] = [
    [0, 0],
    ...Array.from({ length: CHAPTER_COUNT }, (_, i) => [drawStart(i), drawEnd(i)] as [number, number]),
    OUTRO_DRAW,
    [1.0001, 1.0001],
  ];
  let travel = { from: -1, to: 0, f: 0 };
  for (let j = 0; j < windows.length - 1; j++) {
    const end = windows[j][1];
    const next = windows[j + 1][0];
    if (p >= end && p < next) {
      travel = { from: j - 1, to: j, f: clamp01((p - end) / (next - end)) };
      break;
    }
  }

  return { chapters, outro, cam, travel };
}

/** How visible each copy panel is (-1 intro, 0..4 chapters, 5 outro), with a little drift. */
export function panel(p: number, i: number) {
  if (i < 0) {
    const k = clamp01(1 - p / (INTRO * 0.75));
    return { o: k ** 1.5, y: (1 - k) * -24 };
  }
  if (i >= CHAPTER_COUNT) {
    const k = clamp01((p - (OUTRO + 0.45 * OUT)) / (0.25 * OUT));
    return { o: k, y: (1 - k) * 40 };
  }
  // In once the camera has settled, out quickly before the next shot: two panels are never
  // visible together, and no copy lingers while the next sketch moves under it.
  const u = (p - start(i)) / CH;
  const fadeIn = clamp01((u - 0.14) / 0.14);
  const fadeOut = clamp01((0.94 - u) / 0.08);
  const o = Math.min(fadeIn, fadeOut) ** 1.5;
  return { o, y: u < 0.5 ? (1 - fadeIn) * 32 : (1 - fadeOut) * -24 };
}

/** Which rail item is current. */
export const current = (p: number) =>
  p < INTRO ? -1 : p >= OUTRO + 0.4 * OUT ? CHAPTER_COUNT : Math.min(CHAPTER_COUNT - 1, Math.floor((p - INTRO) / CH));
