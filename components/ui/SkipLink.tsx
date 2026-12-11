export function SkipLink() {
  return (
    <a
      href="#main"
      className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-pill bg-paper px-4 py-3 label-mono text-ink transition-transform duration-(--duration-ui) ease-out-expo focus-visible:translate-y-[var(--safe-top)]"
    >
      Skip to content
    </a>
  );
}
