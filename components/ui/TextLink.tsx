import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string };

/** Inline link with an animated underline that draws left → right on hover/focus. */
export function TextLink({ href, className, children, ...rest }: Props) {
  const external = /^https?:/.test(href);
  const classes = cn(
    "rounded-[2px] bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-[position:0_100%] bg-no-repeat pb-0.5",
    "transition-[background-size,color] duration-(--duration-large) ease-out-expo",
    "hover:bg-[image:var(--signal-text)] hover:bg-[length:100%_2px]",
    "focus-visible:bg-[length:100%_2px]",
    className,
  );

  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
        <span aria-hidden="true"> ↗</span>
      </a>
    );
  }
  if (/^(mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}
