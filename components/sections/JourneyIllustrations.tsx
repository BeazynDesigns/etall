import NextImage from "next/image";
import beazynMerch from "@/assets/work/shared/beazyn-merch.webp";
import { BeazifyDots } from "@/components/layout/BeazifyDots";

/**
 * Beazyn's own merch made by Beazify, photographed: the "Object" stage of the journey and the
 * Make page. Real, not a client claim.
 */

/** Beazyn's own merch, photographed: tee, laptop sleeve and shopping bag, made by Beazify. */
export function ObjectMerch() {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-beazify-mist">
      <NextImage
        src={beazynMerch}
        alt="A black Beazyn tee on a hanger beside a Beazyn laptop sleeve and a cream shopping bag, each with the b mark"
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        placeholder="blur"
        className="object-cover"
      />
      <span className="absolute top-4 right-4 flex items-center gap-2 rounded-pill bg-white px-3 py-1.5 label-mono text-beazify-ink">
        Made by Beazify <BeazifyDots />
      </span>
    </div>
  );
}
