"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { SantaHat } from "@/components/festive/SantaHat";
import { LagosClock } from "@/components/os/LagosClock";
import { Button } from "@/components/ui/Button";
import { useScrollDirection } from "@/lib/hooks/useScrollDirection";
import { primaryNav, START_HREF } from "@/lib/site";
import { cn } from "@/lib/utils/cn";
import { BeazifyDots } from "./BeazifyDots";
import { Menu, type MenuContact } from "./Menu";

/**
 * One header, two postures (Addendum A).
 * Phones: OS status bar (logo · Lagos time · Menu). Desktop: Apple-style slim nav.
 * Frosted light glass everywhere, except at the very top of the home page, where it takes the
 * hero's near-black so it reads as part of the dark chapter. Hides on scroll down.
 */
export function SiteHeader({ contact }: { contact: MenuContact }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { direction, atTop } = useScrollDirection();
  const hidden = direction === "down" && !menuOpen;
  // Dark over the home page's story (it says when it is under the header), else at the top of home.
  const [overStory, setOverStory] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setOverStory(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener("bz-story", on);
    return () => window.removeEventListener("bz-story", on);
  }, []);
  const overDarkHero = pathname === "/" && (atTop || overStory);

  return (
    <>
      <header
        style={{ viewTransitionName: "site-header" }}
        data-hidden={hidden || undefined}
        className={cn(
          "fixed inset-x-0 top-0 z-50 pt-safe transition-[transform,background-color,backdrop-filter] duration-500 ease-out-expo",
          "data-[hidden]:-translate-y-[110%]",
          overDarkHero ? "theme-ink" : "theme-light material",
        )}
      >
        <div className="container-site flex h-14 items-center gap-6 md:h-16">
          <Link href="/" aria-label="Beazyn, home" className="flex h-11 shrink-0 pressable items-center">
            <span className="relative">
              <Logo className="h-7 w-auto md:h-8" on={overDarkHero ? "dark" : "light"} decorative />
              <SantaHat />
            </span>
          </Link>

          {/* Phone: live Lagos time in the middle of the status bar */}
          <span className="flex flex-1 items-center justify-center gap-2 label-mono text-muted md:hidden">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            <LagosClock />
          </span>

          {/* Desktop: editorial links */}
          <nav aria-label="Primary" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-1">
              {primaryNav.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex h-11 items-center gap-2 rounded-pill px-4 text-small font-medium transition-colors",
                        active ? "text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {item.label}
                      {"endorsement" in item && (
                        <>
                          <BeazifyDots />
                          <span className="sr-only">, with {item.endorsement}</span>
                        </>
                      )}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-4 bottom-2 h-px origin-left bg-signal transition-transform duration-500 ease-out-expo",
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-3 md:ml-0 md:flex-1 md:justify-end lg:flex-none">
            <span className="hidden items-center gap-2 label-mono text-muted xl:flex">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
              <LagosClock />
            </span>
            <Button href={START_HREF} className="hidden h-9 px-4 md:inline-flex">
              Start a project
            </Button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              className="flex h-11 pressable items-center gap-2 rounded-pill bg-fg/[0.06] px-4 text-small font-medium hover:bg-fg/10 md:h-9"
            >
              <span aria-hidden="true" className="flex flex-col gap-1">
                <span className="block h-px w-4 bg-current" />
                <span className="block h-px w-4 bg-current" />
              </span>
              Menu
            </button>
          </div>
        </div>
      </header>
      <Menu open={menuOpen} onClose={() => setMenuOpen(false)} contact={contact} />
    </>
  );
}
