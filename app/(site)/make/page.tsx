import type { Metadata } from "next";
import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { Configurator } from "@/components/make/Configurator";
import { MockupToReal } from "@/components/make/MockupToReal";
import { WornGallery } from "@/components/make/WornGallery";
import { Gifting, ProductGrid, TwoPaths } from "@/components/make/BeazifyModules";
import { PageTransition } from "@/components/motion/PageTransition";
import { NextStep } from "@/components/page/NextStep";
import { PageHeader } from "@/components/page/PageHeader";
import { ObjectMerch } from "@/components/sections/JourneyIllustrations";
import { Button } from "@/components/ui/Button";
import { getBeazifyProducts } from "@/lib/content";
import { beazifyLink, getSettings } from "@/lib/content/settings";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";
import { START_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "Print, merch and packaging, made by Beazify",
  description:
    "Beazyn designs it, Beazify makes it: print, banners, merchandise, packaging and corporate gifting, delivered across Nigeria.",
  alternates: { canonical: "/make" },
};

export default async function MakePage() {
  const [settings, products] = await Promise.all([getSettings(), getBeazifyProducts()]);
  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Make", path: "/make" },
        ])}
      />
      <PageHeader
        icons={["shirt", "make", "printer"]}
        label="Make · powered by Beazify"
        title={
          <>
            Beazyn designs it. Beazify <em className="text-muted not-italic">makes it.</em>
          </>
        }
        lead={settings.beazify.oneLiner}
      >
        <Button href={`${START_HREF}?service=make`} size="lg">
          Bundle with a Beazyn project
        </Button>
        <a
          href={beazifyLink(settings.beazify.url, "/", settings.beazify.referralCode, "make-hero")}
          className="inline-flex h-14 pressable items-center gap-2 rounded-pill bg-beazify-mist px-7 text-body text-beazify-ink"
        >
          Order directly on Beazify <BeazifyDots /> ↗
        </a>
      </PageHeader>

      <MockupToReal />
      <WornGallery />

      <section aria-labelledby="story" className="grid-site items-center gap-y-10 py-section">
        <div className="col-span-full flex flex-col gap-5 lg:col-span-5">
          <h2 id="story" className="text-h2">
            From screen to street.
          </h2>
          <p className="text-lead text-muted">
            A brand people only see on screens is half a brand. The tee your team wears, the banner at your
            launch and the box a client unwraps are where people actually hold it.
          </p>
          <p className="text-lead text-muted">
            Because we design for Beazify&apos;s machines from the start, colors match, files are print-ready
            and nothing gets lost between the studio and the shop floor.
          </p>
        </div>
        <div className="col-span-full lg:col-span-6 lg:col-start-7">
          <ObjectMerch />
        </div>
      </section>

      <section aria-labelledby="try" className="container-site py-section">
        <h2 id="try" className="mb-10 text-h2">
          Try it on.
        </h2>
        <Configurator beazifyBase={settings.beazify.url} />
      </section>

      <TwoPaths settings={settings} content="make" />
      <ProductGrid products={products} settings={settings} content="make" limit={8} />
      <Gifting />
      <NextStep
        title="Need it designed first? We'll take it from brief to box."
        href={`${START_HREF}?service=make`}
        cta="Start a project"
        secondary={{ href: "/services/make", label: "How Make works" }}
      />
    </PageTransition>
  );
}
