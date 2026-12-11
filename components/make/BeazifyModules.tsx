import Link from "next/link";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { Artwork } from "@/components/media/Artwork";
import { Picture } from "@/components/media/Media";
import { Reveal } from "@/components/motion/Reveal";
import { formatNaira } from "@/lib/content/labels";
import { GIFTING_IMAGE } from "@/lib/content/service-images";
import type { BeazifyProduct } from "@/lib/content/types";
import { beazifyLink, type Settings } from "@/lib/content/settings";
import { START_HREF } from "@/lib/site";

/** Beazify modules use Beazify's own colors inside a contained card (brief §7.3). */

export function ProductGrid({
  products,
  settings,
  limit = 8,
  content = "make",
}: {
  products: BeazifyProduct[];
  settings: Settings;
  limit?: number;
  content?: string;
}) {
  if (!products.length) return null;
  const list = [...products].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, limit);
  return (
    <section aria-labelledby="products" className="container-site py-section">
      <div className="rounded-card bg-beazify-mist p-5 text-beazify-ink md:p-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 label-mono">
              Live from Beazify <BeazifyDots />
            </p>
            <h2 id="products" className="mt-3 text-h2">
              What we can make
            </h2>
          </div>
          <a
            href={beazifyLink(settings.beazify.url, "/", settings.beazify.referralCode, `${content}-all`)}
            className="inline-flex h-11 items-center gap-2 self-start rounded-pill border border-beazify-ink/20 px-5 text-small hover:border-beazify-ink"
          >
            Browse the full catalog ↗
          </a>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {list.map((p) => (
            <li key={p.slug}>
              <a
                href={beazifyLink(
                  settings.beazify.url,
                  `/products/${p.slug}`,
                  settings.beazify.referralCode,
                  content,
                )}
                className="group flex h-full pressable flex-col overflow-hidden rounded-[18px] bg-white"
              >
                <span className="relative aspect-square overflow-hidden">
                  {p.image ? (
                    <Picture image={p.image} sizes="(min-width: 768px) 25vw, 50vw" />
                  ) : (
                    <Artwork art={{ seed: p.slug, tone: "beazify" }} />
                  )}
                </span>
                <span className="flex flex-1 flex-col gap-1 p-4">
                  <span className="text-body leading-tight font-medium">{p.name}</span>
                  {p.short && <span className="text-small text-beazify-ink/70">{p.short}</span>}
                  {p.startingPrice !== undefined && (
                    <span className="mt-auto pt-3 text-small">
                      From <strong>{formatNaira(p.startingPrice)}</strong>
                      {p.baseQty ? (
                        <span className="text-beazify-ink/70">
                          {" "}
                          / {p.baseQty} {p.unit}
                        </span>
                      ) : null}
                    </span>
                  )}
                  {p.turnaround && <span className="label-mono text-beazify-ink/70">{p.turnaround}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-small text-beazify-ink/70">
          Prices from Beazify&apos;s catalog, before delivery. Live pricing and artwork upload happen on
          beazify.com.
        </p>
      </div>
    </section>
  );
}

export function TwoPaths({ settings, content = "make" }: { settings: Settings; content?: string }) {
  return (
    <section aria-labelledby="two-paths" className="container-site py-section">
      <h2 id="two-paths" className="text-h2">
        Two ways in.
      </h2>
      <div className="mt-10 grid gap-3 md:grid-cols-2 md:gap-(--gutter)">
        <Reveal className="flex flex-col justify-between gap-10 rounded-card bg-beazify-mist p-6 text-beazify-ink md:p-10">
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 label-mono">
              I have my artwork <BeazifyDots />
            </p>
            <p className="text-h3">Upload it, pick a product, see the price instantly.</p>
            <p className="text-body text-beazify-ink/70">
              Order straight from Beazify. No call, no brief, no waiting on us.
            </p>
          </div>
          <a
            href={beazifyLink(settings.beazify.url, "/", settings.beazify.referralCode, `${content}-artwork`)}
            className="inline-flex h-14 pressable items-center justify-center rounded-pill bg-beazify-ink px-7 text-body text-white md:self-start"
          >
            Order directly on Beazify ↗
          </a>
        </Reveal>
        <Reveal
          delay={120}
          className="flex flex-col justify-between gap-10 rounded-card p-6 border-signal md:p-10"
        >
          <div className="flex flex-col gap-3">
            <p className="label-mono text-muted">I need it designed</p>
            <p className="text-h3">We design it, Beazify makes it.</p>
            <p className="text-body text-muted">
              Flyers, banners, merch ranges and gift boxes designed by Beazyn, then produced by Beazify. One
              team, one deadline.
            </p>
          </div>
          <Link
            href={`${START_HREF}?service=make`}
            className="inline-flex h-14 pressable items-center justify-center rounded-pill bg-fg px-7 text-body text-bg md:self-start"
          >
            Bundle with a Beazyn project →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function Gifting() {
  return (
    <section aria-labelledby="gifting" className="container-site py-section">
      <div className="grid gap-8 overflow-hidden rounded-card bg-surface md:grid-cols-2">
        <div className="relative min-h-72">
          <Picture image={GIFTING_IMAGE} sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
        <div className="flex flex-col gap-6 p-6 md:py-12 md:pr-12">
          <p className="flex items-center gap-2 label-mono text-muted">
            Corporate gifting <BeazifyDots />
          </p>
          <h2 id="gifting" className="text-h2">
            Gift boxes people keep.
          </h2>
          <ul className="flex flex-col gap-2 text-body">
            {[
              "Onboarding kits for new staff",
              "End-of-year gifts for clients and teams",
              "Conference and event packs",
              "Bulk pricing tiers, delivered across Nigeria",
            ].map((x) => (
              <li key={x} className="flex items-center gap-3">
                <span aria-hidden="true" className="size-1 rounded-full bg-beazify-magenta" />
                {x}
              </li>
            ))}
          </ul>
          <p className="text-small text-muted">
            Tell us how many, your budget per gift and the delivery date. We&apos;ll come back with options.
          </p>
          <Link
            href={`${START_HREF}?service=make&q=${encodeURIComponent("Corporate gifting: ")}`}
            className="inline-flex h-14 pressable items-center justify-center self-start rounded-pill bg-fg px-7 text-body text-bg"
          >
            Request a gifting quote →
          </Link>
        </div>
      </div>
    </section>
  );
}
