import type { ReactNode } from "react";
import { SplitLines } from "@/components/motion/SplitLines";

/** Page opening: label, H1 (line reveal), optional lead and actions. One H1 per page. */
export function PageHeader({
  label,
  title,
  lead,
  children,
}: {
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="grid-site gap-y-8 pt-[calc(var(--safe-top)+7rem)] pb-12 md:pt-44 md:pb-20">
      <p className="col-span-full flex items-center gap-2 label-mono text-muted">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
        {label}
      </p>
      <SplitLines as="h1" onView={false} className="col-span-full text-h1 lg:col-span-10">
        {title}
      </SplitLines>
      {lead && <div className="col-span-full max-w-2xl text-lead text-muted lg:col-span-7">{lead}</div>}
      {children && <div className="col-span-full flex flex-wrap gap-3">{children}</div>}
    </header>
  );
}
