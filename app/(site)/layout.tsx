import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ConsentProvider } from "@/components/layout/Consent";
import { Cursor } from "@/components/motion/Cursor";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { DockBar } from "@/components/layout/DockBar";
import { Festive } from "@/components/festive/Festive";
import { PreviewBadge } from "@/components/layout/PreviewBadge";
import { SignalProvider } from "@/components/layout/SignalProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/ui/SkipLink";
import { isPreview } from "@/lib/content";
import { beazifyLink, getSettings } from "@/lib/content/settings";
import { JsonLd, SITE_URL } from "@/lib/seo/JsonLd";
import { ServiceWorker } from "@/components/layout/ServiceWorker";

/** Site shell: nav / status bar, menu, dock, footer, cursor, smooth scroll (Phase 3). */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const { address } = settings;

  return (
    <ConsentProvider>
      <SignalProvider
        contact={{ email: settings.email, phone: settings.phones[0], whatsappHref: settings.whatsappHref }}
      >
        <SkipLink />
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              name: settings.name,
              url: SITE_URL,
              inLanguage: "en",
              publisher: { "@id": `${SITE_URL}/#org` },
            },
            {
              "@context": "https://schema.org",
              // ProfessionalService is a LocalBusiness: eligible for local results in Lagos.
              "@type": ["Organization", "ProfessionalService"],
              "@id": `${SITE_URL}/#org`,
              name: settings.name,
              legalName: settings.legalName,
              url: SITE_URL,
              logo: `${SITE_URL}/brand/beazyn-logo-color.svg`,
              image: `${SITE_URL}/brand/beazyn-mark.svg`,
              email: settings.email,
              telephone: settings.phones[0]?.href.replace("tel:", ""),
              description: settings.description,
              address: {
                "@type": "PostalAddress",
                streetAddress: address.street || undefined,
                addressLocality: address.locality,
                addressRegion: address.region,
                addressCountry: "NG",
              },
              areaServed: [
                { "@type": "City", name: "Lagos" },
                { "@type": "Country", name: "Nigeria" },
              ],
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  contactType: "sales",
                  email: settings.email,
                  telephone: settings.phones[0]?.href.replace("tel:", ""),
                  areaServed: "NG",
                  availableLanguage: ["en"],
                },
              ],
              knowsAbout: [
                "Brand identity design",
                "Logo design",
                "Website design and development",
                "Mobile app development",
                "UI/UX design",
                "AI assistants and automation",
                "Digital marketing",
                "Print and merchandise",
              ],
              sameAs: [...settings.socials.map((x) => x.href), settings.beazify.url],
            },
          ]}
        />
        <ServiceWorker />
        <SmoothScroll>
          <SiteHeader
            contact={{
              email: settings.email,
              phones: settings.phones,
              socials: settings.socials,
              address: [address.street, address.locality, address.region].filter(Boolean).join(", "),
              beazifyHref: beazifyLink(settings.beazify.url, "/", settings.beazify.referralCode, "menu"),
            }}
          />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter settings={settings} />
          {isPreview && <PreviewBadge />}
          <DockBar />
          <Festive />
          <Cursor />
        </SmoothScroll>
        {process.env.VERCEL && <Analytics />}
        {process.env.VERCEL && <SpeedInsights />}
      </SignalProvider>
    </ConsentProvider>
  );
}
