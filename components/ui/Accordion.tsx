import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type AccordionItem = { id: string; title: string; meta?: string; content: ReactNode };

/**
 * Native <details> accordion: keyboard and screen-reader accessible with zero JS,
 * animated via ::details-content where supported. `exclusive` lets only one row open.
 */
export function Accordion({
  items,
  exclusive = false,
  name,
  className,
}: {
  items: AccordionItem[];
  exclusive?: boolean;
  /** Group name for exclusive mode; must be unique per page. */
  name?: string;
  className?: string;
}) {
  return (
    <div className={cn("border-t border-rule", className)}>
      {items.map((item) => (
        <details
          key={item.id}
          name={exclusive ? (name ?? "accordion") : undefined}
          className="accordion group border-b border-rule"
        >
          <summary className="flex min-h-16 pressable cursor-pointer items-center gap-4 py-5 md:py-6 [&:active]:scale-100">
            {item.meta && <span className="w-10 shrink-0 label-mono text-muted">{item.meta}</span>}
            <span className="flex-1 font-display text-h3">{item.title}</span>
            <span
              aria-hidden="true"
              className="relative grid size-11 shrink-0 place-items-center rounded-pill border border-rule transition-colors duration-(--duration-ui) group-open:border-transparent group-open:bg-fg group-open:text-bg"
            >
              <span className="absolute h-px w-3.5 bg-current" />
              <span className="absolute h-3.5 w-px bg-current transition-transform duration-(--duration-large) ease-out-expo group-open:scale-y-0" />
            </span>
          </summary>
          <div className="pb-8 text-lead text-muted md:pr-24 md:pl-14">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
