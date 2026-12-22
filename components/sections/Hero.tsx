import { SplitLines } from "@/components/motion/SplitLines";
import { HeroBackdrop } from "@/components/three/HeroBackdrop";
import { Button } from "@/components/ui/Button";
import { HeroKey } from "./HeroKey";
import { START_HREF } from "@/lib/site";

/**
 * Home hero (brief §5.1): a dark chapter (Apple-style) over the signal ribbon, then the page
 * turns light. A key whose bow is the "b" points into a keyhole of real work (Brand, Exposure,
 * Technology); headline, one-line promise and two CTAs.
 */
export function Hero({ headline, tagline }: { headline: string; tagline: string }) {
  // Set one word in the signal gradient: "screen" if present, else the last word.
  const accent = /\bscreen\b/i.test(headline)
    ? "screen"
    : (headline
        .replace(/[.!?]$/, "")
        .split(" ")
        .at(-1) ?? "");
  const [before, after] = (() => {
    const i = headline.toLowerCase().lastIndexOf(accent.toLowerCase());
    return i < 0 ? [headline, ""] : [headline.slice(0, i), headline.slice(i + accent.length)];
  })();

  return (
    <section aria-label="Introduction" className="theme-ink relative isolate min-h-svh overflow-hidden">
      <div className="hk-calm absolute inset-0 opacity-55">
        <HeroBackdrop />
      </div>
      <HeroKey />
      <div className="hero-out hk-content relative grid-site min-h-svh content-end gap-y-8 pt-[calc(var(--safe-top)+6rem)] pb-[calc(var(--safe-bottom)+8rem)] md:pb-24">
        <p className="col-span-full flex items-center gap-2 label-mono text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
          Brand · Exposure · Technology
        </p>
        <SplitLines as="h1" onView={false} className="col-span-full text-display lg:col-span-9">
          {before}
          <em className="text-signal not-italic">
            {headline.slice(before.length, before.length + accent.length)}
          </em>
          {after}
        </SplitLines>
        <div className="col-span-full flex flex-col gap-8 lg:col-span-6">
          <p className="max-w-xl text-lead text-muted">{tagline}</p>
          <div className="flex flex-wrap gap-3">
            <Button href={START_HREF} size="lg">
              Start a project
            </Button>
            <Button href="/work" variant="ghost" size="lg">
              See the work
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
