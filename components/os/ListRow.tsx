import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Settings-style row (OS posture): leading icon, title, optional detail, trailing value + chevron.
 * Grouped rows sit in a rounded surface on mobile and flatten into ruled editorial rows on desktop.
 */
export function ListRow({
  href,
  title,
  detail,
  value,
  leading,
  external,
}: {
  href: string;
  title: string;
  detail?: string;
  value?: string;
  leading?: ReactNode;
  external?: boolean;
}) {
  const inner = (
    <>
      {leading && (
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-surface-raised">
          {leading}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body text-fg">{title}</span>
        {detail && <span className="truncate text-small text-muted">{detail}</span>}
      </span>
      {value && <span className="shrink-0 text-small text-muted">{value}</span>}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-4 shrink-0 text-muted transition-transform duration-(--duration-ui) ease-out-expo group-hover:translate-x-0.5"
      >
        {external ? (
          <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        ) : (
          <path d="m6 3.5 4.5 4.5L6 12.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        )}
      </svg>
    </>
  );
  const cls =
    "pressable group flex min-h-14 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-fg/[0.04] md:px-0 md:py-5 md:hover:bg-transparent";

  return (
    <li className="border-b border-rule last:border-b-0 md:last:border-b">
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {inner}
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : /^(mailto:|tel:)/.test(href) ? (
        <a href={href} className={cls}>
          {inner}
        </a>
      ) : (
        <Link href={href} className={cls}>
          {inner}
        </Link>
      )}
    </li>
  );
}

export function ListGroup({
  label,
  children,
  className,
  headingLevel = "h3",
}: {
  label?: string;
  children: ReactNode;
  className?: string;
  headingLevel?: "h2" | "h3";
}) {
  const H = headingLevel;
  return (
    <section className={className} aria-label={label}>
      {label && <H className="mb-2 px-4 label-mono text-muted md:px-0">{label}</H>}
      <ul
        className={cn(
          "overflow-hidden rounded-surface bg-surface md:border-t md:border-rule md:bg-transparent",
        )}
      >
        {children}
      </ul>
    </section>
  );
}
