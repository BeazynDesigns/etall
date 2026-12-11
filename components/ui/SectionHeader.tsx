import type { ReactNode } from "react";
import { SplitLines } from "@/components/motion/SplitLines";
import { cn } from "@/lib/utils/cn";

/** Label + headline (+ optional aside) used to open every section. */
export function SectionHeader({
  label,
  title,
  aside,
  as = "h2",
  className,
  id,
}: {
  label: string;
  title: ReactNode;
  aside?: ReactNode;
  as?: "h1" | "h2";
  className?: string;
  id?: string;
}) {
  return (
    <header id={id} className={cn("grid-site items-end gap-y-6", className)}>
      <div className="col-span-full flex flex-col gap-5 lg:col-span-8">
        <p className="flex items-center gap-2 label-mono text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
          {label}
        </p>
        <SplitLines as={as} className={as === "h1" ? "text-h1" : "text-h2"}>
          {title}
        </SplitLines>
      </div>
      {aside && <div className="col-span-full lg:col-span-4 lg:justify-self-end">{aside}</div>}
    </header>
  );
}
