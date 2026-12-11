import { cn } from "@/lib/utils/cn";

export type OrbState = "idle" | "listening" | "answering";

/**
 * Signal's visual (brief §6). Pure CSS so it costs nothing on first load:
 * breathes when idle, ripples when listening, streams colour while answering.
 * Decorative; the control that wraps it carries the accessible name.
 */
export function SignalOrb({
  state = "idle",
  size = 28,
  className,
}: {
  state?: OrbState;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-state={state}
      style={{ width: size, height: size }}
      className={cn("signal-orb relative inline-block shrink-0", className)}
    >
      <span className="signal-orb__core" />
      {state === "listening" && <span className="signal-orb__ripple" />}
    </span>
  );
}
