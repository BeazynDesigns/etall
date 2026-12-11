import { Marquee } from "@/components/motion/Marquee";
import { Reveal } from "@/components/motion/Reveal";
import { Picture } from "@/components/media/Media";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { ClientLogo, Stat, Testimonial } from "@/lib/content/types";
import { StatCounter } from "./StatCounter";

/** Proof (brief §5.1): client marquee, three counted stats, testimonials. Each part hides if empty. */
export function Proof({
  clients,
  stats,
  testimonials,
}: {
  clients: ClientLogo[];
  stats: Stat[];
  testimonials: Testimonial[];
}) {
  if (!clients.length && !stats.length && !testimonials.length) return null;
  return (
    <section aria-labelledby="proof" className="py-section">
      <SectionHeader
        id="proof"
        label="Proof"
        title={
          <>
            Trusted by teams who <em className="text-muted not-italic">ship.</em>
          </>
        }
      />

      {clients.length > 0 && (
        <div className="container-site mt-20">
          <Marquee label="Clients">
            {clients.map((c) => (
              <li key={c.name} className="flex h-16 shrink-0 items-center">
                {c.logo?.source ? (
                  <span className="relative block h-10 w-36">
                    <Picture image={c.logo} sizes="144px" className="object-contain" />
                  </span>
                ) : (
                  <span className="font-display text-h3 whitespace-nowrap text-muted">{c.name}</span>
                )}
              </li>
            ))}
          </Marquee>
        </div>
      )}

      {stats.length > 0 && (
        <dl className="grid-site mt-20 gap-y-10 md:mt-28">
          {stats.map((s) => (
            <div
              key={s.label}
              className="col-span-full flex flex-col gap-2 border-t border-rule pt-6 md:col-span-2 lg:col-span-4"
            >
              <dt className="order-2 text-body text-muted">{s.label}</dt>
              <dd className="order-1 font-display text-display leading-none">
                <StatCounter value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {testimonials.length > 0 && (
        <ul
          tabIndex={0}
          aria-label="Testimonials, scroll sideways"
          className="container-site mt-20 scrollbar-none flex snap-x snap-mandatory gap-(--gutter) overflow-x-auto pb-4 md:mt-28 md:grid md:grid-cols-3 md:overflow-visible"
        >
          {testimonials.slice(0, 3).map((t, i) => (
            <li key={t.name} className="w-[85%] shrink-0 snap-start md:w-auto">
              <Reveal delay={i * 120} className="h-full">
                <figure className="flex h-full flex-col justify-between gap-8 rounded-card bg-surface p-6 md:p-8">
                  <blockquote className="text-lead">
                    <p>&ldquo;{t.quote}&rdquo;</p>
                  </blockquote>
                  <figcaption className="flex items-center gap-4">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-signal">
                      {t.photo && <Picture image={t.photo} sizes="48px" />}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-body">{t.name}</span>
                      <span className="text-small text-muted">
                        {t.title}, {t.company}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
