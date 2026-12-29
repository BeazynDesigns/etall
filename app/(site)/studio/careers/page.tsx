import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/PageTransition";
import { NextStep } from "@/components/page/NextStep";
import { PageHeader } from "@/components/page/PageHeader";
import { getRoles } from "@/lib/content";
import { getSettings } from "@/lib/content/settings";
import { breadcrumbs, JsonLd, SITE_URL } from "@/lib/seo/JsonLd";

export const metadata: Metadata = {
  title: "Careers at a Lagos design and tech studio",
  description:
    "Careers at Beazyn, a brand and technology studio in Lagos that hires for craft and curiosity. See open roles, or send us your portfolio.",
  alternates: { canonical: "/studio/careers" },
};

export default async function CareersPage() {
  const [roles, settings] = await Promise.all([getRoles(), getSettings()]);
  const email = settings.email;
  return (
    <PageTransition>
      <JsonLd
        data={[
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Studio", path: "/studio" },
            { name: "Careers", path: "/studio/careers" },
          ]),
          ...roles.map((r) => ({
            "@context": "https://schema.org",
            "@type": "JobPosting",
            title: r.title,
            description: r.summary,
            datePosted: r.postedAt,
            employmentType: r.employmentType?.toUpperCase().replace("-", "_"),
            hiringOrganization: { "@type": "Organization", name: "Beazyn", sameAs: SITE_URL },
            jobLocation: {
              "@type": "Place",
              address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
            },
          })),
        ]}
      />
      <PageHeader
        label="Studio · Careers"
        title={
          <>
            Do the best work of your <em className="accent">career.</em>
          </>
        }
        lead="Brand, product and production under one roof, in a studio that makes things you can hold. We hire for craft and curiosity."
      />
      <section aria-labelledby="roles" className="container-site">
        <h2 id="roles" className="label-mono text-muted">
          Open roles
        </h2>
        {roles.length ? (
          <ul className="mt-4 flex flex-col gap-3 md:gap-0 md:border-t md:border-rule">
            {roles.map((r) => (
              <li
                key={r.slug}
                className="grid gap-4 rounded-surface bg-surface p-5 md:grid-cols-12 md:items-center md:gap-(--gutter) md:border-b md:border-rule md:bg-transparent md:px-0 md:py-8"
              >
                <div className="md:col-span-5">
                  <h3 className="text-h3">{r.title}</h3>
                  <p className="text-small text-muted">
                    {[r.employmentType, r.location].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <p className="text-body text-muted md:col-span-5">{r.summary}</p>
                <a
                  href={
                    r.applyUrl ?? `mailto:${email}?subject=${encodeURIComponent(`Application: ${r.title}`)}`
                  }
                  className="inline-flex h-11 pressable items-center justify-center rounded-pill border border-rule px-5 text-small hover:border-fg md:col-span-2 md:justify-self-end"
                >
                  Apply <span className="sr-only">for {r.title}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 max-w-2xl text-lead text-muted">
            No open roles right now. We still want to see great work: send your portfolio to{" "}
            <a href={`mailto:${email}?subject=Portfolio`} className="text-fg underline underline-offset-4">
              {email}
            </a>
            .
          </p>
        )}
      </section>
      <NextStep title="Curious what we work on?" href="/work" cta="See the work" />
    </PageTransition>
  );
}
