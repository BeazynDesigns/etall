import { SectionHeader } from "@/components/ui/SectionHeader";
import { APP_SLIDES } from "@/lib/content/app-slides";
import { AppShowcase } from "./AppShowcase";

/** "Apps in people's pockets": the auto-switching phone line-up with a section header. */
export function AppsSection({ label = "Apps we've shipped" }: { label?: string }) {
  return (
    <section aria-labelledby="apps" className="py-section">
      <SectionHeader
        id="apps"
        label={label}
        title={
          <>
            In people&apos;s pockets, <em className="text-muted not-italic">every day.</em>
          </>
        }
      />
      <div className="rise-in container-site mt-12 md:mt-16">
        <AppShowcase slides={APP_SLIDES} />
      </div>
    </section>
  );
}
