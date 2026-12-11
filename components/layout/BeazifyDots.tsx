/** Beazify's CMYK endorsement mark, used beside "Make" (brief §7.1). */
export function BeazifyDots({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex gap-0.5 ${className ?? ""}`}>
      <span className="size-1 rounded-full bg-beazify-cyan" />
      <span className="size-1 rounded-full bg-beazify-magenta" />
      <span className="size-1 rounded-full bg-beazify-yellow" />
    </span>
  );
}
