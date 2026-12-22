import type { Metadata } from "next";
import { Suspense } from "react";
import { BriefBuilder } from "@/components/ai/BriefBuilder";
import { LeadForm } from "@/components/forms/LeadForm";
import { PageTransition } from "@/components/motion/PageTransition";
import { PageHeader } from "@/components/page/PageHeader";
import { getSettings } from "@/lib/content/settings";
import { breadcrumbs, JsonLd } from "@/lib/seo/JsonLd";

export const metadata: Metadata = {
  title: "Start a project",
  description:
    "Turn your idea into a project brief in about three minutes with Signal, or send us a short form. A strategist replies within one working day.",
  alternates: { canonical: "/start" },
};

/** The main conversion page (brief §5.7): AI brief builder, with a classic form, booking and email alongside. */
export default async function StartPage() {
  const s = await getSettings();
  return (
    <PageTransition>
      <JsonLd
        data={breadcrumbs([
          { name: "Home", path: "/" },
          { name: "Start a project", path: "/start" },
        ])}
      />
      <PageHeader
        icons={["plus", "bulb", "chat"]}
        label="Start a project"
        title={
          <>
            Let&apos;s shape it <em className="text-muted not-italic">together.</em>
          </>
        }
        lead="Signal asks a few sharp questions and builds your brief as you talk. Prefer a form, a call or email? They're all just below."
      />
      <div className="container-site">
        <Suspense fallback={<div className="min-h-[32rem] rounded-card bg-surface" />}>
          <BriefBuilder studioEmail={s.email} calLink={s.calLink} />
        </Suspense>
      </div>

      <section aria-labelledby="classic" className="grid-site gap-y-12 py-section">
        <div className="col-span-full flex flex-col gap-6 lg:col-span-4">
          <h2 id="classic" className="text-h2">
            Prefer the classic way?
          </h2>
          <p className="text-lead text-muted">
            Send a short form, book a time, or write to us. Same people, same reply time.
          </p>
          <ul className="flex flex-col gap-3">
            <li>
              <a
                href={`mailto:${s.email}`}
                className="text-h3 underline decoration-rule decoration-1 underline-offset-[0.2em] hover:decoration-current"
              >
                {s.email}
              </a>
            </li>
            {s.phones.map((p) => (
              <li key={p.href}>
                <a href={p.href} className="text-body text-muted hover:text-fg">
                  {p.display}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-full lg:col-span-7 lg:col-start-6">
          <Suspense>
            <StartForm email={s.email} />
          </Suspense>
        </div>
        {s.calLink && (
          <div className="col-span-full overflow-hidden rounded-card bg-surface">
            <iframe
              src={`${s.calLink}${s.calLink.includes("?") ? "&" : "?"}embed=true&theme=dark`}
              title="Book a call with Beazyn"
              className="h-[640px] w-full"
              loading="lazy"
            />
          </div>
        )}
      </section>
    </PageTransition>
  );
}

function StartForm({ email }: { email: string }) {
  return <LeadForm source="start-form" studioEmail={email} />;
}
