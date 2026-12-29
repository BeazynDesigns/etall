import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/LeadForm";
import { PageTransition } from "@/components/motion/PageTransition";
import { ListGroup, ListRow } from "@/components/os/ListRow";
import { LagosClock } from "@/components/os/LagosClock";
import { Glyph } from "@/components/os/Glyph";
import { NextStep } from "@/components/page/NextStep";
import { PageHeader } from "@/components/page/PageHeader";
import { getSettings } from "@/lib/content/settings";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";
import { START_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact our design studio in Lekki, Lagos",
  description: "Email, call or WhatsApp Beazyn in Lekki, Lagos. We reply within one working day.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const addressLine = [s.address.street, s.address.locality, s.address.region].filter(Boolean).join(", ");
  const mapHref =
    s.address.mapUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${addressLine}, ${s.address.country}`)}`;

  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <PageHeader
        label="Contact"
        title={
          <>
            Say <em className="accent">hello.</em>
          </>
        }
        lead={
          <>
            It&apos;s <LagosClock prefix="" className="text-fg" /> in Lagos. We reply within one working day.
          </>
        }
      />
      <div className="grid-site gap-y-16">
        <div className="col-span-full flex flex-col gap-8 lg:col-span-5">
          <a
            href={`mailto:${s.email}`}
            className="w-fit text-h2 underline decoration-rule decoration-1 underline-offset-[0.18em] hover:decoration-current"
          >
            {s.email}
          </a>
          <ListGroup label="Talk to us" headingLevel="h2">
            {s.phones.map((p) => (
              <ListRow
                key={p.href}
                href={p.href}
                title={`Call ${p.display}`}
                leading={<Glyph name="phone" className="size-5" />}
              />
            ))}
            {s.whatsappHref && (
              <ListRow
                href={s.whatsappHref}
                title="Chat on WhatsApp"
                detail="+234 707 300 0029"
                external
                leading={<Glyph name="contact" className="size-5" />}
              />
            )}
            {s.calLink && (
              <ListRow href={s.calLink} title="Book a call" detail="Pick a time that suits you" external />
            )}
            <ListRow href={`mailto:${s.email}?subject=Press`} title="Press" detail={s.email} />
            <ListRow href="/studio/careers" title="Careers" detail="Open roles and portfolios" />
          </ListGroup>
          <ListGroup label="Visit" headingLevel="h2">
            <ListRow
              href={mapHref}
              title={`${s.address.locality}, ${s.address.region}`}
              detail={s.address.street || undefined}
              external
            />
          </ListGroup>
          <ListGroup label="Follow" headingLevel="h2">
            {s.socials.map((x) => (
              <ListRow key={x.href} href={x.href} title={x.name} external />
            ))}
          </ListGroup>
        </div>
        <section aria-labelledby="write" className="col-span-full self-start lg:sticky lg:top-28 lg:col-span-6 lg:col-start-7">
          <h2 id="write" className="mb-8 text-h3">
            Or write to us here
          </h2>
          <LeadForm source="contact" studioEmail={s.email} />
        </section>
      </div>
      <NextStep
        title="Have a project in mind? Signal can turn it into a brief in three minutes."
        href={START_HREF}
        cta="Start a project"
      />
    </PageTransition>
  );
}
