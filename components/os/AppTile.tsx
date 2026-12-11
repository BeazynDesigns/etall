import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { Glyph, type GlyphName } from "./Glyph";

/**
 * Home-screen tile (OS posture). Desktop twin: the large typographic menu row.
 * The glyph sits on a graphite tile with a signal-gradient stroke; Make uses Beazify CMYK.
 */
export function AppTile({
  href,
  label,
  glyph,
  badge,
  variant = "signal",
}: {
  href: string;
  label: string;
  glyph: GlyphName;
  badge?: string;
  variant?: "signal" | "beazify";
}) {
  return (
    <Link
      href={href}
      className="group flex pressable flex-col items-center gap-2 rounded-tile outline-offset-4"
    >
      <span
        className={cn(
          "relative grid aspect-square w-full max-w-[4.25rem] place-items-center rounded-[22%] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]",
          variant === "beazify" ? "bg-beazify-mist text-beazify-ink" : "bg-graphite-raised text-paper",
        )}
      >
        <Glyph name={glyph} className={cn("size-7", variant === "signal" && "[stroke:url(#tile-signal)]")} />
        {variant === "beazify" && (
          <span aria-hidden="true" className="absolute right-2 bottom-2 flex gap-0.5">
            <span className="size-1 rounded-full bg-beazify-cyan" />
            <span className="size-1 rounded-full bg-beazify-magenta" />
            <span className="size-1 rounded-full bg-beazify-yellow" />
          </span>
        )}
        {badge && (
          <span className="absolute -top-1.5 -right-1.5 rounded-pill bg-signal px-1.5 py-0.5 label-mono text-[0.625rem] text-paper">
            {badge}
          </span>
        )}
      </span>
      <span className="text-small leading-none text-fg">{label}</span>
    </Link>
  );
}

/** Shared SVG gradient definition for tile glyph strokes. Render once per page. */
export function TileGradientDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="tile-signal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FCAA1D" />
          <stop offset="1" stopColor="#F0559A" />
        </linearGradient>
      </defs>
    </svg>
  );
}
