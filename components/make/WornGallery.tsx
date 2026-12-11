import NextImage, { type StaticImageData } from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { W } from "@/lib/content/portfolio-images";
import { cn } from "@/lib/utils/cn";

type Tile = {
  src: StaticImageData;
  alt: string;
  caption: string;
  href: string;
  /** Cutouts sit on the studio backdrop; photos fill the tile. */
  cutout?: boolean;
  tall?: boolean;
};

const TILES: Tile[] = [
  {
    src: W["team-kits"]["sports-and-games-yellow"],
    alt: "A squad in yellow Sports & Games Fest jerseys",
    caption: "Sports & Games Fest",
    href: "/work/team-kits",
  },
  {
    src: W["dakore-homes"]["site-vest"],
    alt: "Dakore Homes hi-vis vest and hard hat",
    caption: "Dakore Homes site kit",
    href: "/work/dakore-homes",
    cutout: true,
    tall: true,
  },
  {
    src: W.print["wedding-passport"],
    alt: "Wedding passport invitations with gold foil and ribbon",
    caption: "Wedding invitations",
    href: "/work/print",
  },
  {
    src: W["lnsc-lagos"].uniform,
    alt: "Navy LNSC uniform shirt with gold collar and crests",
    caption: "LNSC uniform",
    href: "/work/lnsc-lagos",
    cutout: true,
    tall: true,
  },
  {
    src: W.uniforms["oss-security"],
    alt: "OSS security jacket and cap with embroidered badges",
    caption: "OSS security jacket",
    href: "/work/uniforms",
    tall: true,
  },
  {
    src: W.print["motherhood-book"],
    alt: "Stacks of the printed Motherhood book",
    caption: "Motherhood, the book",
    href: "/work/print",
  },
  {
    src: W.uniforms["lp39-missions"],
    alt: "LP39 Missions shirt with RCCG and LP39 badges",
    caption: "LP39 Missions",
    href: "/work/uniforms",
    cutout: true,
  },
  {
    src: W.merchandise["oic-tee"],
    alt: "Let There Be Light tee for OIC ’26",
    caption: "OIC ’26 tee",
    href: "/work/merchandise",
    cutout: true,
    tall: true,
  },
  {
    src: W.print["going-above-magazine"],
    alt: "Copies of Going Above magazine in sleeves",
    caption: "Going Above magazine",
    href: "/work/print",
  },
  {
    src: W.merchandise["mtn-bags"],
    alt: "Branded backpack and MTN lunch bag",
    caption: "MTN Foundation kit",
    href: "/work/merchandise",
    cutout: true,
  },
  {
    src: W.uniforms.legrande,
    alt: "White Legrande Properties shirt with department patches",
    caption: "Legrande Properties",
    href: "/work/uniforms",
    cutout: true,
    tall: true,
  },
  {
    src: W["team-kits"]["arts-lagos"],
    alt: "Blue patterned Arts Lagos jersey",
    caption: "Arts Lagos",
    href: "/work/team-kits",
    cutout: true,
  },
];

/** "Worn, carried, kept": a masonry wall of real merch and print, rising in as it scrolls. */
export function WornGallery() {
  return (
    <section aria-labelledby="worn" className="py-section">
      <SectionHeader
        id="worn"
        label="Made by us"
        title={
          <>
            Worn, carried, <em className="text-muted not-italic">kept.</em>
          </>
        }
      />
      <ul className="container-site mt-12 columns-2 gap-3 md:mt-16 md:columns-3 md:gap-5 lg:columns-4">
        {TILES.map((t) => (
          <li key={t.alt} className="rise-in mb-3 break-inside-avoid md:mb-5">
            <Link href={t.href} className="group block">
              <figure>
                <div
                  className={cn(
                    "relative overflow-hidden rounded-[22px]",
                    t.tall ? "aspect-[3/4]" : "aspect-square",
                    t.cutout ? "studio-light" : "bg-surface",
                  )}
                >
                  <div className={cn("absolute", t.cutout ? "inset-[7%]" : "drift inset-0")}>
                    <NextImage
                      src={t.src}
                      alt={t.alt}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                      placeholder={t.cutout ? "empty" : "blur"}
                      className={cn(
                        "transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]",
                        t.cutout ? "object-contain studio-shadow" : "object-cover",
                      )}
                    />
                  </div>
                </div>
                <figcaption className="mt-2 px-1 text-small text-muted group-hover:text-fg">
                  {t.caption}
                </figcaption>
              </figure>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
