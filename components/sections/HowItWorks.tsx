import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { START_HREF } from "@/lib/site";

const STEPS = [
  {
    title: "Tell us what you're building",
    body: "Book a call, send a message, or describe it to Signal. One conversation about your business, your customers and your deadline.",
  },
  {
    title: "Get a plan and a fixed quote",
    body: "We come back with the scope, the timeline and one price. You approve it before any work starts, so there are no surprises later.",
  },
  {
    title: "Watch it come to life",
    body: "Design, build and production happen in one team, with regular check-ins, until it's live, printed or delivered to your door.",
  },
];

/** Three-step process (home). Answers "what happens if I get in touch?" before it's asked. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="py-section">
      <SectionHeader
        id="how-it-works"
        label="How it works"
        title={
          <>
            Three steps. <em className="text-muted not-italic">A fixed price before we start.</em>
          </>
        }
        aside={<Button href={START_HREF}>Start a project</Button>}
      />
      <ol className="container-site mt-12 grid gap-4 md:mt-16 md:grid-cols-3 lg:gap-5">
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 90}>
            <div className="flex h-full flex-col gap-4 rounded-card bg-surface p-7 md:p-9">
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-full bg-fg text-small font-semibold text-bg"
              >
                {i + 1}
              </span>
              <h3 className="text-h3">{s.title}</h3>
              <p className="text-body text-muted">{s.body}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
