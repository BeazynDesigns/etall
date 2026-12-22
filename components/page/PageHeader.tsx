import type { ReactNode } from "react";
import { IconMorph } from "@/components/morph/IconMorph";
import type { MorphIcon } from "@/components/morph/icons";
import { SplitLines } from "@/components/motion/SplitLines";
import { cn } from "@/lib/utils/cn";

/**
 * Page opening: label, H1 (line reveal), optional lead and actions. One H1 per page.
 * With `icons`, a particle icon that morphs through them takes the right-hand side (below the
 * copy on phones), so text and artwork never share space.
 */
export function PageHeader({
  label,
  title,
  lead,
  icons,
  children,
}: {
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  icons?: MorphIcon[];
  children?: ReactNode;
}) {
  const art = !!icons?.length;
  const rows = 2 + (lead ? 1 : 0) + (children ? 1 : 0);
  const span = { 2: "lg:row-span-2", 3: "lg:row-span-3", 4: "lg:row-span-4" }[rows];
  return (
    <header className="grid-site gap-y-8 pt-[calc(var(--safe-top)+7rem)] pb-12 md:pt-44 md:pb-20">
      <p className="col-span-full flex items-center gap-2 label-mono text-muted lg:col-span-7">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
        {label}
      </p>
      <SplitLines
        as="h1"
        onView={false}
        className={cn("col-span-full text-h1", art ? "lg:col-span-7" : "lg:col-span-10")}
      >
        {title}
      </SplitLines>
      {lead && <div className="col-span-full max-w-2xl text-lead text-muted lg:col-span-6">{lead}</div>}
      {children && <div className="col-span-full flex flex-wrap gap-3 lg:col-span-7">{children}</div>}
      {art && (
        <IconMorph
          icons={icons!}
          className={cn(
            "col-span-full mx-auto w-full max-w-[13rem] lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:max-w-[26rem] lg:self-center",
            span,
          )}
        />
      )}
    </header>
  );
}
