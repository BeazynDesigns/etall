import { Reveal } from "@/components/motion/Reveal";

/** Discover → Define → Design & Build → Launch & Grow. OS cards on phones, a ruled timeline on desktop. */
export function ProcessSteps({
  steps,
  title = "How we work",
  id = "process",
}: {
  steps: { title: string; body?: string }[];
  title?: string;
  id?: string;
}) {
  if (!steps.length) return null;
  return (
    <section aria-labelledby={id} className="py-section">
      <h2 id={id} className="container-site text-h2">
        {title}
      </h2>
      <ol className="grid-site mt-12 gap-y-3 md:gap-y-10">
        {steps.map((s, i) => (
          <li key={s.title} className="col-span-full md:col-span-3 lg:col-span-3">
            <Reveal
              delay={i * 90}
              className="flex h-full flex-col gap-4 rounded-surface bg-surface p-5 md:border-t md:border-rule md:bg-transparent md:p-0 md:pt-6"
            >
              <span className="label-mono text-muted">0{i + 1}</span>
              <h3 className="text-h3">{s.title}</h3>
              {s.body && <p className="text-body text-muted">{s.body}</p>}
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
