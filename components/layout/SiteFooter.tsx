import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/brand/Logo";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitLines } from "@/components/motion/SplitLines";
import { ListGroup, ListRow } from "@/components/os/ListRow";
import { LagosClock } from "@/components/os/LagosClock";
import { beazifyLink, type Settings } from "@/lib/content/settings";
import { menuNav, serviceNav, START_HREF } from "@/lib/site";
import { BeazifyDots } from "./BeazifyDots";
import { CookieSettingsButton } from "./Consent";

/** Footer year, cached for a day so the page stays static (brief §13: auto-updating ©). */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter({ settings }: { settings: Settings }) {
  const { address } = settings;
  const addressLine = [address.street, address.locality, address.region].filter(Boolean).join(", ");
  const mapHref =
    address.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${addressLine}, ${address.country}`)}`;
  const bookHref =
    settings.calLink ??
    `mailto:${settings.email}?subject=${encodeURIComponent("Booking a call with Beazyn")}`;
  const beazifyHref = beazifyLink(settings.beazify.url, "/", settings.beazify.referralCode, "footer");

  return (
    <footer className="relative mt-section overflow-hidden bg-surface pb-[calc(var(--safe-bottom)+7rem)] md:pb-10">
      {/* Giant CTA */}
      <section aria-label="Start a project" className="container-site flex flex-col gap-10 pt-16 md:pt-28">
        <p className="flex items-center gap-2 label-mono text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
          Start a project
        </p>
        <Link href={START_HREF} className="group block w-fit" data-cursor="Start">
          <SplitLines as="h2" className="text-display">
            Let&apos;s build <em className="text-signal not-italic">something.</em>
          </SplitLines>
        </Link>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Magnetic>
            <a
              href={`mailto:${settings.email}`}
              className="text-h3 underline decoration-rule decoration-1 underline-offset-[0.2em] transition-colors hover:decoration-current"
            >
              {settings.email}
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={bookHref}
              className="inline-flex h-14 pressable items-center gap-2 rounded-pill bg-fg px-7 text-body font-medium text-bg"
            >
              Book a call <span aria-hidden="true">→</span>
            </a>
          </Magnetic>
        </div>
      </section>

      {/* Link groups: OS grouped lists on phones, editorial columns on desktop */}
      <div className="container-site mt-20 grid gap-8 md:mt-28 md:grid-cols-2 md:gap-(--gutter) lg:grid-cols-4">
        <ListGroup label="Explore">
          {menuNav.map((n) => (
            <ListRow key={n.href} href={n.href} title={n.label} />
          ))}
        </ListGroup>
        <ListGroup label="Services">
          {serviceNav.map((n) => (
            <ListRow key={n.href} href={n.href} title={n.label} />
          ))}
        </ListGroup>
        <ListGroup label="Studio">
          <ListRow
            href={mapHref}
            title={address.locality ? `${address.locality}, ${address.region}` : "Lagos"}
            detail={address.street}
            external
          />
          {settings.phones.map((p) => (
            <ListRow key={p.href} href={p.href} title={p.display} />
          ))}
          {settings.whatsappHref && <ListRow href={settings.whatsappHref} title="WhatsApp" external />}
        </ListGroup>
        <ListGroup label="Elsewhere">
          {settings.socials.map((s) => (
            <ListRow key={s.href} href={s.href} title={s.name} external />
          ))}
        </ListGroup>
      </div>

      {/* Sister company */}
      <div className="container-site mt-12">
        <a
          href={beazifyHref}
          className="flex pressable flex-col gap-2 rounded-card bg-beazify-mist p-5 text-beazify-ink md:flex-row md:items-center md:justify-between md:p-6"
        >
          <span className="flex items-center gap-2 label-mono">
            Sister company · Beazify <BeazifyDots />
          </span>
          <span className="max-w-2xl text-small">{settings.beazify.oneLiner}</span>
          <span aria-hidden="true" className="text-lead">
            ↗
          </span>
        </a>
      </div>

      {/* Base */}
      <div className="container-site mt-12 flex flex-col gap-6 border-t border-rule pt-8 md:flex-row md:items-center md:justify-between">
        <Logo className="h-8 w-auto" on="light" />
        <p className="text-small text-muted">
          © <CurrentYear /> {settings.legalName}
        </p>
        <ul className="flex flex-wrap gap-x-6 text-small text-muted">
          <li>
            <Link href="/legal/privacy" className="inline-flex min-h-11 items-center hover:text-fg">
              Privacy
            </Link>
          </li>
          <li>
            <Link href="/legal/cookies" className="inline-flex min-h-11 items-center hover:text-fg">
              Cookies
            </Link>
          </li>
          <li>
            <CookieSettingsButton className="inline-flex min-h-11 items-center hover:text-fg" />
          </li>
          <li>
            <Link href="/legal/terms" className="inline-flex min-h-11 items-center hover:text-fg">
              Terms
            </Link>
          </li>
          <li className="inline-flex min-h-11 items-center gap-2 label-mono">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            <LagosClock />
          </li>
        </ul>
      </div>
    </footer>
  );
}
