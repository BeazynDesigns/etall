import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "solid" | "ghost";
type Size = "md" | "lg";

type Common = {
  variant?: Variant;
  size?: Size;
  /** Trailing icon (decorative). Defaults to an arrow for links. */
  icon?: ReactNode | false;
  className?: string;
  children: ReactNode;
};

type AsLink = Common & { href: string } & Omit<
    ComponentPropsWithoutRef<"a">,
    "href" | "className" | "children"
  >;
type AsButton = Common & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<"button">,
    "className" | "children"
  >;
export type ButtonProps = AsLink | AsButton;

const base =
  "pressable group/btn relative inline-flex min-h-11 select-none items-center justify-center gap-2.5 rounded-pill font-sans font-medium whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-(--duration-ui) ease-out-expo disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40";

const variants: Record<Variant, string> = {
  // Apple-style: the main action is a solid pill in the text colour (black on light, white on
  // dark chapters). A soft brand glow on hover keeps a hint of the signal gradient.
  primary:
    "bg-fg text-bg hover:bg-fg/85 hover:shadow-[0_12px_32px_-14px_var(--color-signal-magenta)] focus-visible:shadow-[0_12px_32px_-14px_var(--color-signal-magenta)]",
  solid:
    "bg-fg text-bg hover:bg-fg/85 hover:shadow-[0_12px_32px_-14px_var(--color-signal-magenta)] focus-visible:shadow-[0_12px_32px_-14px_var(--color-signal-magenta)]",
  ghost: "bg-fg/[0.06] text-fg hover:bg-fg/10 focus-visible:bg-fg/10",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-small",
  lg: "h-14 px-7 text-body",
};

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 transition-transform duration-(--duration-ui) ease-out-expo group-hover/btn:translate-x-0.5"
    >
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", icon, className, children } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  if (props.href !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { href, variant: _v, size: _s, icon: _i, className: _c, children: _ch, ...rest } = props;
    const external = /^(https?:|mailto:|tel:)/.test(href);
    const trailing = icon === undefined ? <Arrow /> : icon || null;
    const content = (
      <>
        <span>{children}</span>
        {trailing}
      </>
    );
    return external ? (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    ) : (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { href: _h, variant: _v, size: _s, icon: _i, className: _c, children: _ch, type, ...rest } = props;
  return (
    <button type={type ?? "button"} className={classes} {...rest}>
      <span>{children}</span>
      {icon || null}
    </button>
  );
}
