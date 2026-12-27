import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/brand/Logo";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitLines } from "@/components/motion/SplitLines";
import { beazifyLink, type Settings } from "@/lib/content/settings";
import { menuNav, START_HREF } from "@/lib/site";
import { BeazifyDots } from "./BeazifyDots";
import { CookieSettingsButton } from "./Consent";

/** Copyright year: 2027 from now on, then it follows the calendar. Cached for a day so pages stay static. */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{Math.max(2027, new Date().getFullYear())}</>;
}

const link = "transition-colors hover:text-fg";

/**
 * Footer: one invitation, then three short columns (pages, studio, elsewhere) and a quiet base line.
 * Plain links, no cards, no repeated menus.
 */
export function SiteFooter({ settings }: { settings: Settings }) {
  const { address } = settings;
  const addressLine = [address.street, address.locality, address.region].filter(Boolean).join(", ");
  const mapHref =
    address.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${addressLine}, ${address.country}`)}`;
  const beazifyHref = beazifyLink(settings.beazify.url, "/", settings.beazify.referralCode, "footer");

  return (
    <footer className="relative mt-section bg-surface pb-[calc(var(--safe-bottom)+7rem)] md:pb-10">
      {/* The invitation */}
      <section
        aria-label="Start a project"
        className="container-site flex flex-col gap-8 pt-16 md:flex-row md:items-end md:justify-between md:pt-24"
      >
        <Link href={START_HREF} className="group block w-fit" data-cursor="Start">
          <SplitLines as="h2" className="text-display">
            Let’s build <em className="accent">something.</em>
          </SplitLines>
        </Link>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:mb-3">
          <Magnetic>
            <a
              href={`mailto:${settings.email}`}
              className="text-lead underline decoration-rule decoration-1 underline-offset-[0.25em] transition-colors hover:decoration-current"
            >
              {settings.email}
            </a>
          </Magnetic>
          {settings.calLink && (
            <a
              href={settings.calLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-pill bg-fg px-5 text-small font-medium text-bg"
            >
              Book a call <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </section>

      {/* Three short columns */}
      <div className="container-site mt-16 grid grid-cols-2 gap-x-(--gutter) gap-y-10 border-t border-rule pt-10 text-small md:mt-24 md:grid-cols-4">
        <nav aria-label="Footer" className="flex flex-col gap-3">
          <p className="label-mono text-muted">Pages</p>
          <ul className="flex flex-col gap-2">
            {menuNav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3">
          <p className="label-mono text-muted">Studio</p>
          <address className="flex flex-col gap-2 not-italic">
            <a href={mapHref} target="_blank" rel="noreferrer" className={link}>
              {address.street && (
                <>
                  {address.street}
                  <br />
                </>
              )}
              {address.locality ? `${address.locality}, ${address.region}` : "Lagos"}
            </a>
            {settings.phones.map((p) => (
              <a key={p.href} href={p.href} className={link}>
                {p.display}
              </a>
            ))}
          </address>
        </div>

        <div className="flex flex-col gap-3">
          <p className="label-mono text-muted">Elsewhere</p>
          <ul className="flex flex-col gap-2">
            {settings.whatsappHref && (
              <li>
                <a href={settings.whatsappHref} target="_blank" rel="noreferrer" className={link}>
                  WhatsApp chat
                </a>
              </li>
            )}
            {settings.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" className={link}>
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3">
          <p className="label-mono text-muted">Sister company</p>
          <a href={beazifyHref} className={`${link} inline-flex items-center gap-2`}>
            Beazify <BeazifyDots /> <span aria-hidden="true">↗</span>
          </a>
          <p className="max-w-56 text-muted">Print, merch and signage by the team behind Beazyn.</p>
        </div>
      </div>

      {/* Base */}
      <div className="container-site mt-16 flex flex-col gap-5 text-small text-muted md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <Logo className="h-7 w-auto" on="light" />
          <p>
            © <CopyrightYear /> {settings.legalName}
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5">
          <li>
            <Link href="/legal/privacy" className={`${link} inline-flex min-h-11 items-center`}>
              Privacy
            </Link>
          </li>
          <li>
            <Link href="/legal/terms" className={`${link} inline-flex min-h-11 items-center`}>
              Terms
            </Link>
          </li>
          <li>
            <Link href="/legal/cookies" className={`${link} inline-flex min-h-11 items-center`}>
              Cookies
            </Link>
          </li>
          <li>
            <CookieSettingsButton className={`${link} inline-flex min-h-11 items-center`} />
          </li>
        </ul>
      </div>
    </footer>
  );
}
