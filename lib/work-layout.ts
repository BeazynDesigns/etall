/**
 * Editorial rhythm for the work grid: rows alternate a wide and a narrow project (7/5, then 5/7
 * on large screens), and the narrow one drops a little, so the page reads like a spread rather
 * than a wall of identical tiles. Images keep their 4:3 so nothing staged gets cropped.
 */
export function workSpan(idx: number): { li: string; sizes: string } {
  const row = Math.floor(idx / 2);
  const first = idx % 2 === 0;
  const wide = row % 2 === 0 ? first : !first;
  return {
    li: wide
      ? "col-span-full md:col-span-3 lg:col-span-7"
      : "col-span-full md:col-span-3 lg:col-span-5 lg:mt-28",
    sizes: wide ? "(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw",
  };
}
