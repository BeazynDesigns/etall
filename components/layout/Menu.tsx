"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { useLenis } from "@/components/motion/SmoothScroll";
import { AppTile, TileGradientDefs } from "@/components/os/AppTile";
import { LagosClock } from "@/components/os/LagosClock";
import { SignalOrb } from "@/components/os/SignalOrb";
import { menuNav, START_HREF } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { BeazifyDots } from "./BeazifyDots";
import { useSignal } from "./SignalProvider";

export type MenuContact = {
  email: string;
  phones: { display: string; href: string }[];
  socials: { name: string; href: string }[];
  address: string;
  beazifyHref: string;
};

/**
 * Full-screen menu on native <dialog> (focus trap, Esc, inert page for free).
 * Phones: a home screen of app tiles plus widgets. Desktop: big typographic list.
 */
export function Menu({
  open,
  onClose,
  contact,
}: {
  open: boolean;
  onClose: () => void;
  contact: MenuContact;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Contents mount on first open, so closed menus cost nothing at page load.
  const [mounted, setMounted] = useState(false);
  if (open && !mounted) setMounted(true);
  const lenis = useLenis();
  const pathname = usePathname();
  const signal = useSignal();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      lenis?.stop();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, lenis]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const handle = () => {
      lenis?.start();
      onClose();
    };
    d.addEventListener("close", handle);
    return () => d.removeEventListener("close", handle);
  }, [onClose, lenis]);

  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} aria-label="Menu" className="menu theme-ink">
      {mounted && (
        <>
          <TileGradientDefs />
          <div className="flex min-h-dvh flex-col pt-safe pb-safe">
            <div className="container-site flex h-14 items-center justify-between md:h-20">
              <Link
                href="/"
                onClick={close}
                aria-label="Beazyn, home"
                className="flex h-11 pressable items-center"
              >
                <Logo className="h-7 w-auto md:h-9" decorative />
              </Link>
              <button
                type="button"
                onClick={close}
                className="flex h-11 pressable items-center gap-2 rounded-pill bg-fg/10 px-4 text-small font-medium hover:bg-fg/15"
              >
                <span aria-hidden="true" className="relative size-4">
                  <span className="absolute top-1/2 left-0 h-px w-4 rotate-45 bg-current" />
                  <span className="absolute top-1/2 left-0 h-px w-4 -rotate-45 bg-current" />
                </span>
                Close
              </button>
            </div>

            {/* ---------- Phone: home screen ---------- */}
            <div className="container-site flex flex-1 flex-col gap-6 pt-4 md:hidden">
              <div className="grid grid-cols-2 gap-3">
                <div
                  className="menu-item flex aspect-square flex-col justify-between rounded-[24px] bg-surface p-4"
                  style={{ ["--i" as string]: 0 }}
                >
                  <span className="label-mono text-muted">Lagos</span>
                  <span className="font-display text-[2rem] leading-none tracking-[-0.03em]">
                    <LagosClock prefix="" />
                  </span>
                  <span className="text-small text-muted">Studio time</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    signal.open();
                  }}
                  className="menu-item flex aspect-square pressable flex-col justify-between rounded-[24px] bg-surface p-4 text-left"
                  style={{ ["--i" as string]: 1 }}
                >
                  <SignalOrb size={36} />
                  <span>
                    <span className="block font-display text-[1.375rem] leading-tight">Ask Signal</span>
                    <span className="text-small text-muted">Studio assistant</span>
                  </span>
                </button>
              </div>

              <nav aria-label="Menu">
                <ul className="grid grid-cols-4 gap-x-3 gap-y-5">
                  {menuNav.map((item, i) => (
                    <li
                      key={item.href}
                      className="menu-item"
                      style={{ ["--i" as string]: i + 2 }}
                      onClick={close}
                    >
                      <AppTile
                        href={item.href}
                        label={item.label}
                        glyph={item.glyph}
                        variant={item.glyph === "make" ? "beazify" : "signal"}
                      />
                    </li>
                  ))}
                  <li className="menu-item" style={{ ["--i" as string]: menuNav.length + 2 }} onClick={close}>
                    <AppTile href={START_HREF} label="New project" glyph="start" />
                  </li>
                </ul>
              </nav>

              <div className="menu-item mt-auto flex flex-col gap-1 pb-6" style={{ ["--i" as string]: 10 }}>
                <a href={`mailto:${contact.email}`} className="text-lead">
                  {contact.email}
                </a>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-small text-muted">
                  {contact.socials.map((s) => (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center hover:text-fg"
                      >
                        {s.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ---------- Desktop: typographic list ---------- */}
            <div className="container-site hidden flex-1 grid-cols-12 gap-(--gutter) pt-10 pb-12 md:grid">
              <nav aria-label="Menu" className="col-span-12 lg:col-span-8">
                <ul className="menu-list flex flex-col">
                  {menuNav.map((item, i) => {
                    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                      <li
                        key={item.href}
                        className="menu-item border-b border-rule"
                        style={{ ["--i" as string]: i }}
                      >
                        <Link
                          href={item.href}
                          onClick={close}
                          aria-current={active ? "page" : undefined}
                          className="menu-link group flex items-baseline gap-6 py-3"
                        >
                          <span aria-hidden="true" className="w-8 label-mono text-muted">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "font-display text-h1 transition-colors duration-300",
                              active && "text-signal",
                            )}
                          >
                            {item.label}
                          </span>
                          {item.glyph === "make" && (
                            <span className="flex items-center gap-2 label-mono text-muted">
                              <BeazifyDots /> with Beazify
                            </span>
                          )}
                          <span
                            aria-hidden="true"
                            className="ml-auto translate-x-[-0.5rem] text-h2 opacity-0 transition-[opacity,transform] duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100"
                          >
                            →
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <aside
                className="menu-item col-span-12 flex flex-col gap-8 lg:col-span-3 lg:col-start-10"
                style={{ ["--i" as string]: 7 }}
              >
                <Link
                  href={START_HREF}
                  onClick={close}
                  className="flex pressable items-center justify-between rounded-card p-5 text-lead border-signal"
                >
                  Start a project <span aria-hidden="true">→</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    signal.open();
                  }}
                  className="flex pressable items-center gap-3 rounded-card bg-surface p-5 text-left"
                >
                  <SignalOrb size={32} />
                  <span>
                    <span className="block text-body">Ask Signal</span>
                    <span className="text-small text-muted">⌘K / Ctrl+K anywhere</span>
                  </span>
                </button>
                <div className="flex flex-col gap-2">
                  <span className="label-mono text-muted">Say hello</span>
                  <a href={`mailto:${contact.email}`} className="text-lead hover:text-accent">
                    {contact.email}
                  </a>
                  {contact.phones.map((p) => (
                    <a key={p.href} href={p.href} className="text-body text-muted hover:text-fg">
                      {p.display}
                    </a>
                  ))}
                </div>
                <div className="flex flex-col gap-2">
                  <span className="label-mono text-muted">Studio</span>
                  <p className="text-body text-muted">{contact.address}</p>
                </div>
                <ul className="flex flex-col gap-1">
                  {contact.socials.map((s) => (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center text-body hover:text-accent"
                      >
                        {s.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                        <span aria-hidden="true" className="ml-1 text-muted">
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={contact.beazifyHref}
                      className="inline-flex min-h-9 items-center gap-2 text-body hover:text-accent"
                    >
                      Beazify <BeazifyDots />
                    </a>
                  </li>
                </ul>
              </aside>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
