import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WorkCard } from "@/components/work/WorkCard";
import type { WorkCard as WorkCardT } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

/** Large alternating cards (brief §5.1). Editorial offsets on desktop, a clean stack on phones. */
export function SelectedWork({ work }: { work: WorkCardT[] }) {
  if (!work.length) return null;
  return (
    <section aria-labelledby="selected-work" className="py-section">
      <SectionHeader
        id="selected-work"
        label="Selected work"
        title={
          <>
            Proof, not <em className="text-muted not-italic">promises.</em>
          </>
        }
        aside={
          <Button href="/work" variant="ghost">
            All work
          </Button>
        }
      />
      {/* Apple-style: one big lead project, then a calm two-up grid. */}
      <ul className="container-site mt-12 grid gap-x-5 gap-y-14 md:mt-16 md:grid-cols-2">
        {work.map((w, i) => (
          <Reveal
            as="li"
            key={w.slug}
            delay={i === 0 ? 0 : (i % 2) * 80}
            className={cn(i === 0 && "md:col-span-2")}
          >
            <WorkCard
              work={w}
              sizes={i === 0 ? "100vw" : "(min-width: 768px) 50vw, 100vw"}
              aspect={i === 0 ? "aspect-square md:aspect-[21/10]" : "aspect-[4/3]"}
            />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
