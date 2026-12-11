import { Artwork } from "@/components/media/Artwork";
import { Picture } from "@/components/media/Media";
import { Reveal } from "@/components/motion/Reveal";
import type { TeamMember } from "@/lib/content/types";

/** Team grid (brief §5.5): consistent portraits, candid shot on hover/focus, name, role, LinkedIn. */
export function TeamGrid({ team }: { team: TeamMember[] }) {
  if (!team.length) return null;
  return (
    <ul className="grid-site gap-y-12">
      {team.map((m, i) => (
        <li key={m.slug} id={m.slug} className="col-span-2 scroll-mt-28 md:col-span-2 lg:col-span-3">
          <Reveal delay={(i % 4) * 90} className="group flex flex-col gap-4">
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-surface bg-surface"
              tabIndex={m.candid ? 0 : undefined}
              aria-label={m.candid ? `${m.name}, show candid photo` : undefined}
            >
              {m.photo ? (
                <Picture image={m.photo} sizes="(min-width: 1024px) 25vw, 50vw" />
              ) : (
                <>
                  <Artwork
                    art={{
                      seed: m.slug,
                      tone: (["signal", "violet", "amber", "graphite"] as const)[i % 4],
                      motif: "rings",
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 grid place-items-center font-display text-[clamp(2.5rem,7vw,5rem)] text-paper mix-blend-overlay"
                  >
                    {m.name
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                </>
              )}
              {m.candid && (
                <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100">
                  <Picture image={m.candid} sizes="(min-width: 1024px) 25vw, 50vw" />
                </div>
              )}
            </div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-body font-medium">{m.name}</h3>
                <p className="text-small text-muted">{m.role}</p>
              </div>
              {m.linkedin && (
                <a
                  href={m.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-11 shrink-0 place-items-center rounded-pill border border-rule hover:border-fg"
                >
                  <span className="sr-only">{m.name} on LinkedIn (opens in a new tab)</span>
                  <span aria-hidden="true" className="text-small font-medium">
                    in
                  </span>
                </a>
              )}
            </div>
            {m.bio && <p className="text-small text-muted">{m.bio}</p>}
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
