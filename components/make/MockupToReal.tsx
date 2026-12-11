import NextImage from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { W } from "@/lib/content/portfolio-images";

const SCENES = [
  {
    slug: "team-kits",
    client: "Sports & Games Fest",
    line: "Approved as a mock-up on Monday. Muddy by Saturday.",
    mock: W["team-kits"]["sports-and-games"],
    mockAlt: "Mock-up of the orange Sports & Games Fest jersey",
    photo: W["team-kits"]["sports-and-games-team"],
    photoAlt: "The squad wearing the orange Sports & Games Fest jerseys on the pitch",
    position: "50% 40%",
  },
  {
    slug: "team-kits",
    client: "Keystone Bank",
    line: "A bank's colours, carried onto the polo field.",
    mock: W["team-kits"]["keystone-bank"],
    mockAlt: "Mock-up of the Keystone Bank sports kit",
    photo: W["team-kits"]["keystone-polo-team"],
    photoAlt: "Four polo players in Keystone Bank jerseys and caps",
    position: "50% 45%",
  },
  {
    slug: "dakore-homes",
    client: "Dakore Green Estate",
    line: "One shirt, and a sales team that looks like a team.",
    mock: W["dakore-homes"]["green-estate-shirt"],
    mockAlt: "Mock-up of the Dakore Green Estate shirt",
    photo: W["dakore-homes"]["team-photo"],
    photoAlt: "The Dakore Green Estate team wearing the green-and-black shirts",
    position: "50% 30%",
  },
];

/**
 * "From mock-up to match day" (Make page). Each scene starts on the approved mock-up and, as it
 * scrolls, the mock-up shrinks into its corner to reveal the real thing being worn. Pure CSS
 * scroll-driven animation (see .mtr-* in globals.css); without support it shows the end state.
 */
export function MockupToReal() {
  return (
    <section aria-labelledby="mock-to-real" className="pt-section">
      <SectionHeader
        id="mock-to-real"
        label="Worn in real life"
        title={
          <>
            From mock-up <em className="text-muted not-italic">to match day.</em>
          </>
        }
      />
      <ol className="mt-10">
        {SCENES.map((s, i) => (
          <li key={s.client} className="mtr-scene">
            <div className="mtr-stage container-site flex flex-col justify-center gap-5 py-10">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="text-h3">
                  <span className="text-muted">{String(i + 1).padStart(2, "0")} · </span>
                  {s.client}
                </h3>
                <p className="text-body text-muted">{s.line}</p>
              </div>
              <figure className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-surface sm:aspect-[16/10] lg:max-h-[72svh]">
                <div className="mtr-photo absolute inset-0">
                  <NextImage
                    src={s.photo}
                    alt={s.photoAlt}
                    fill
                    sizes="(min-width: 1600px) 1500px, 100vw"
                    placeholder="blur"
                    className="object-cover"
                    style={{ objectPosition: s.position }}
                  />
                </div>
                <div className="mtr-mock absolute overflow-hidden rounded-[20px] shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)] studio-light">
                  <span className="absolute inset-[8%]">
                    <NextImage
                      src={s.mock}
                      alt={s.mockAlt}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-contain studio-shadow"
                    />
                  </span>
                </div>
                <figcaption className="absolute top-4 right-4 grid rounded-pill material px-4 py-2 text-small font-medium">
                  <span className="mtr-label-mock col-start-1 row-start-1">The mock-up</span>
                  <span className="mtr-label-real col-start-1 row-start-1">In real life</span>
                </figcaption>
              </figure>
              <Link
                href={`/work/${s.slug}`}
                className="self-start text-body font-medium text-accent hover:underline"
              >
                See the project <span aria-hidden="true">›</span>
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
