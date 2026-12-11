import type { Art, Tone } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

/**
 * Generated, on-brand artwork built from the logo's vocabulary: rings, stems, grid.
 * Deterministic per seed, so a project always gets the same picture. Used as poster art
 * before real photography exists, and for every image in design-preview mode.
 *
 * Rendered as inline SVG injected as one HTML string: React treats it as a single opaque node
 * (nothing to hydrate per shape, sent once in the payload), and inline SVG is never a
 * largest-contentful-paint candidate, so placeholder art can't skew LCP.
 */

const TONES: Record<Tone, { bg: string; stops: string[]; ink: string }> = {
  signal: { bg: "#151417", stops: ["#FCAA1D", "#EF524D", "#D51F76", "#A7028A"], ink: "#F4F1EA" },
  violet: { bg: "#140A16", stops: ["#F0559A", "#D51F76", "#A7028A", "#4B0F52"], ink: "#F4F1EA" },
  amber: { bg: "#1A1207", stops: ["#FCAA1D", "#FB882A", "#EF524D", "#D51F76"], ink: "#F4F1EA" },
  paper: { bg: "#F4F1EA", stops: ["#0B0B0C", "#1A1A1D", "#D51F76", "#A7028A"], ink: "#0B0B0C" },
  graphite: { bg: "#1A1A1D", stops: ["#F4F1EA", "#8A8780", "#D51F76", "#FCAA1D"], ink: "#F4F1EA" },
  beazify: { bg: "#F5F5F7", stops: ["#3A9FDD", "#F2373A", "#EBC12B", "#111111"], ink: "#1D1D1F" },
};

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 1600;
const H = 1000;
const n = (v: number) => Math.round(v * 10) / 10;

/** Build the SVG markup for an artwork (pure; works on server and client). */
export function artworkSvg(art: Art): string {
  const id = `a${(art.seed + art.tone)
    .split("")
    .reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7)
    .toString(36)
    .replace("-", "_")}`;
  const r = rng(art.seed);
  const t = TONES[art.tone];
  const motifs = ["rings", "bars", "grid", "wave", "orbit"] as const;
  const motif = art.motif ?? motifs[Math.floor(r() * motifs.length)];
  const angle = Math.round(r() * 360);
  const cx = 400 + r() * 800;
  const cy = 250 + r() * 500;
  const g = `url(#${id}g)`;
  const out: string[] = [];

  if (motif === "rings") {
    const count = 4 + Math.floor(r() * 4);
    const step = 60 + r() * 50;
    for (let i = count; i > 0; i--)
      out.push(
        `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(i * step)}" fill="none" stroke="${g}" stroke-width="${n(step * 0.42)}" opacity="${n(0.35 + (i / count) * 0.65)}"/>`,
      );
    out.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(step * 0.5)}" fill="${g}"/>`);
  } else if (motif === "bars") {
    const count = 7 + Math.floor(r() * 6);
    const bw = W / (count * 1.6);
    for (let i = 0; i < count; i++) {
      const h = 200 + r() * 750;
      out.push(
        `<rect x="${n(80 + i * bw * 1.6)}" y="${n(H - h)}" width="${n(bw)}" height="${n(h)}" rx="${n(bw / 2)}" fill="${g}" opacity="${n(0.55 + r() * 0.45)}"/>`,
      );
    }
  } else if (motif === "grid") {
    const cols = 8,
      rows = 5,
      s = W / cols;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const v = r();
        if (v < 0.45) continue;
        out.push(
          v > 0.85
            ? `<circle cx="${n(x * s + s / 2)}" cy="${n(y * s + s / 2)}" r="${n(s * 0.42)}" fill="${g}"/>`
            : `<rect x="${n(x * s + 6)}" y="${n(y * s + 6)}" width="${n(s - 12)}" height="${n(s - 12)}" fill="${t.stops[Math.floor(r() * 4)]}" opacity="${n(0.18 + r() * 0.5)}"/>`,
        );
      }
  } else if (motif === "wave") {
    for (let i = 0; i < 6; i++) {
      const y0 = 150 + i * 140 + r() * 60;
      const a = 120 + r() * 160;
      out.push(
        `<path d="M -100 ${n(y0)} C ${W * 0.25} ${n(y0 - a)}, ${W * 0.5} ${n(y0 + a)}, ${W * 0.75} ${n(y0 - a / 2)} S ${W + 200} ${n(y0 + a)}, ${W + 200} ${n(y0)}" fill="none" stroke="${g}" stroke-width="${n(30 + r() * 70)}" stroke-linecap="round" opacity="${n(0.4 + r() * 0.6)}"/>`,
      );
    }
  } else {
    for (let i = 1; i <= 5; i++)
      out.push(
        `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${i * 150}" ry="${i * 70}" fill="none" stroke="${t.ink}" stroke-opacity="0.18" stroke-width="2" transform="rotate(${(angle % 40) - 20} ${n(cx)} ${n(cy)})"/>`,
      );
    for (let i = 0; i < 7; i++) {
      const a = r() * Math.PI * 2,
        k = 1 + Math.floor(r() * 5);
      out.push(
        `<circle cx="${n(cx + Math.cos(a) * k * 150)}" cy="${n(cy + Math.sin(a) * k * 70)}" r="${n(14 + r() * 40)}" fill="${g}"/>`,
      );
    }
    out.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="110" fill="${g}"/>`);
  }

  const stops = t.stops
    .map((c, i) => `<stop offset="${n(i / (t.stops.length - 1))}" stop-color="${c}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}g" gradientTransform="rotate(${angle} .5 .5)">${stops}</linearGradient><radialGradient id="${id}v" cx="50%" cy="50%" r="75%"><stop offset="60%" stop-color="${t.bg}" stop-opacity="0"/><stop offset="100%" stop-color="${t.bg}" stop-opacity=".7"/></radialGradient></defs><rect width="${W}" height="${H}" fill="${t.bg}"/>${out.join("")}<rect width="${W}" height="${H}" fill="url(#${id}v)"/></svg>`;
}

export const artworkSrc = (art: Art) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artworkSvg(art))}`;

export function Artwork({ art, className, label }: { art: Art; className?: string; label?: string }) {
  return (
    <span
      className={cn("block size-full overflow-hidden", className)}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: artworkSvg(art) }}
    />
  );
}
