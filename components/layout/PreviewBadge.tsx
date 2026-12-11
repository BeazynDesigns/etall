/** Shown on every page while design-preview content is on. Never ships to production. */
export function PreviewBadge() {
  return (
    <div
      role="note"
      className="pointer-events-none fixed bottom-[calc(var(--safe-bottom)+5.75rem)] left-1/2 z-[60] -translate-x-1/2 rounded-pill border border-signal-amber/40 bg-ink/85 px-3 py-1.5 label-mono whitespace-nowrap text-signal-amber backdrop-blur md:bottom-6 md:left-6 md:translate-x-0"
    >
      Design preview · sample content
    </div>
  );
}
