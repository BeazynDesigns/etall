/**
 * Beazyn logo as cached SVG files (public/brand), not inline paths: each instance is one
 * <img> tag instead of ~10KB of markup repeated in the HTML and the RSC payload.
 * `on` says what it sits on: "dark" (paper wordmark) or "light" (ink wordmark).
 * Size with height classes (e.g. `h-8 w-auto`); width/height attributes reserve the aspect ratio.
 */
type Variant = "lockup" | "mark" | "mono" | "mark-mono";

const FILES: Record<Variant, { dark: string; light: string; w: number; h: number }> = {
  lockup: { dark: "beazyn-logo-on-dark.svg", light: "beazyn-logo-color.svg", w: 655, h: 365 },
  mono: { dark: "beazyn-logo-white.svg", light: "beazyn-logo-ink.svg", w: 655, h: 365 },
  mark: { dark: "beazyn-mark.svg", light: "beazyn-mark.svg", w: 194, h: 298 },
  "mark-mono": { dark: "beazyn-mark-white.svg", light: "beazyn-mark-ink.svg", w: 194, h: 298 },
};

export function Logo({
  variant = "lockup",
  on = "dark",
  className,
  decorative = false,
}: {
  variant?: Variant;
  on?: "dark" | "light";
  className?: string;
  decorative?: boolean;
}) {
  const f = FILES[variant];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static vector, served from /brand and cached
    <img
      src={`/brand/${f[on]}`}
      width={f.w}
      height={f.h}
      alt={decorative ? "" : "Beazyn"}
      className={className}
      decoding="async"
    />
  );
}
