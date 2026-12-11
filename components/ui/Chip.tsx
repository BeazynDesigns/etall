import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const shape =
  "inline-flex min-h-11 items-center gap-2 rounded-pill px-4 text-small font-medium transition-[background-color,color,border-color] duration-(--duration-ui) ease-out-expo md:min-h-9";

/** Static tag (discipline, industry). Not interactive. */
export function Tag({ className, ...rest }: ComponentPropsWithoutRef<"span">) {
  return (
    <span
      className={cn(shape, "min-h-0 border border-rule py-1 text-muted md:min-h-0", className)}
      {...rest}
    />
  );
}

type ChipProps = Omit<ComponentPropsWithoutRef<"button">, "type"> & {
  selected: boolean;
  count?: number;
};

/** Toggle chip for filters. Uses aria-pressed so screen readers announce state. */
export function Chip({ selected, count, className, children, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        shape,
        "pressable border",
        selected ? "border-transparent bg-fg text-bg" : "border-rule text-fg hover:border-fg",
        className,
      )}
      {...rest}
    >
      {selected && <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />}
      {children}
      {count !== undefined && (
        <span className={cn("label-mono", selected ? "text-bg/70" : "text-muted")}>{count}</span>
      )}
    </button>
  );
}
