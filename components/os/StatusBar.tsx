import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils/cn";
import { LagosClock } from "./LagosClock";

/**
 * OS-posture top bar: mark · live Lagos time · Menu. Desktop twin: the editorial nav
 * (same mark, same clock in mono, links inline). Phase 3 adds scroll behaviour + menu.
 */
export function StatusBar({
  title,
  onMenu,
  className,
}: {
  title?: string;
  onMenu?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("grid h-14 grid-cols-[1fr_auto_1fr] items-center material px-4", className)}>
      <Link
        href="/"
        aria-label="Beazyn, home"
        className="flex h-11 pressable items-center justify-self-start text-fg"
      >
        <Logo className="h-7 w-auto" decorative />
      </Link>
      <span className="flex items-center gap-2 label-mono text-muted">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
        {title ?? <LagosClock />}
      </span>
      <button
        type="button"
        onClick={onMenu}
        className="pressable justify-self-end rounded-pill bg-fg/10 px-4 py-2.5 text-small font-medium hover:bg-fg/15"
      >
        Menu
      </button>
    </div>
  );
}
