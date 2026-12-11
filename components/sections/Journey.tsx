import NextImage, { type StaticImageData } from "next/image";
import Link from "next/link";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { W } from "@/lib/content/portfolio-images";
import { cn } from "@/lib/utils/cn";
import { JourneyPin } from "./JourneyPin";
import { ObjectMerch } from "./JourneyIllustrations";

/** A real project framed for the journey: cutout on a studio backdrop, captioned and linked. */
function StageArt({
  src,
  alt,
  caption,
  href,
  backdrop = "light",
}: {
  src: StaticImageData;
  alt: string;
  caption: string;
  href: string;
  backdrop?: "light" | "dark";
}) {
  return (
    <figure className="group relative aspect-[4/3] overflow-hidden rounded-card">
      <div className={cn("absolute inset-0", backdrop === "dark" ? "studio-dark" : "studio-light")} />
      <div className="absolute inset-[7%] transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.03]">
        <NextImage
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-contain studio-shadow"
        />
      </div>
      <figcaption className="absolute top-4 right-4">
        <Link
          href={href}
          className="theme-light flex items-center gap-2 rounded-pill bg-white px-3 py-1.5 label-mono text-carbon hover:underline"
        >
          {caption} <span aria-hidden="true">›</span>
        </Link>
      </figcaption>
    </figure>
  );
}

const STAGES = [
  {
    n: "01",
    title: "Idea",
    line: "Strategy and identity",
    body: "We find the one idea your brand stands on, then build the system that says it: mark, colour, type and voice. For the Lagos State Rapid Response Squad, one crest and one livery now run across cars, armoured trucks and boats.",
    art: (
      <StageArt
        src={W["rrs-lagos"].fleet}
        alt="RRS crest beside patrol cars, armoured trucks and a patrol boat in red, white and blue livery"
        caption="Lagos State RRS"
        href="/work/rrs-lagos"
      />
    ),
  },
  {
    n: "02",
    title: "Interface",
    line: "Websites, apps and AI",
    body: "The idea becomes the product people use: fast websites, apps and AI tools, designed and engineered in the same studio. For Hallelujah Challenge, that's an app that opens on worship and joins a live session in one tap.",
    art: (
      <StageArt
        src={W["hallelujah-challenge"]["app-pair"]}
        alt="Hallelujah Challenge app: home screen with Join live, and the sign-in screen"
        caption="Hallelujah Challenge"
        href="/work/hallelujah-challenge"
        backdrop="dark"
      />
    ),
  },
  {
    n: "03",
    title: "Object",
    line: "Made real by Beazify",
    body: "Then it leaves the screen. Our sister company Beazify prints, sews and packs it: uniforms, kits, banners, merch and gift boxes, like our own.",
    art: <ObjectMerch />,
    beazify: true,
  },
];

/**
 * The signature storytelling moment (brief §5.1). Server-rendered markup; JourneyPin adds the
 * pinned, scrubbed horizontal scroll on wide screens with motion (GSAP, loaded on demand).
 * Phones and reduced motion get stacked OS-style cards.
 */
export function Journey() {
  return (
    <section
      id="journey-section"
      aria-labelledby="journey"
      className="journey theme-ink chapter-expand relative overflow-hidden py-section"
    >
      <div className="container-site flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-2 label-mono text-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            How it comes together
          </p>
          <h2 id="journey" className="max-w-3xl text-h2">
            From idea to interface to <em className="text-signal not-italic">object.</em>
          </h2>
        </div>
        <div aria-hidden="true" className="journey-progress hidden h-px w-64 bg-rule">
          <span data-journey-progress className="block h-px origin-left scale-x-0 bg-signal" />
        </div>
      </div>

      <div data-journey-track className="journey-track container-site mt-12 flex flex-col gap-4">
        {STAGES.map((s) => (
          <article
            key={s.n}
            className="journey-stage grid gap-6 rounded-surface bg-surface p-5 md:p-8 lg:grid-cols-12 lg:items-center lg:gap-10"
          >
            <div className="flex flex-col gap-4 lg:col-span-4">
              <p className="label-mono text-muted">{s.n} / 03</p>
              <h3 className="text-h1">{s.title}</h3>
              <p className="flex items-center gap-2 label-mono text-fg">
                {s.line} {s.beazify && <BeazifyDots />}
              </p>
              <p className="max-w-md text-body text-muted">{s.body}</p>
            </div>
            <div className="lg:col-span-8">{s.art}</div>
          </article>
        ))}
      </div>
      <JourneyPin />
    </section>
  );
}
