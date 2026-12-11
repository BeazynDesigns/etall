import { Button } from "@/components/ui/Button";

/** Every page ends with a contextual next step (brief §3 IA rules). */
export function NextStep({
  title,
  href,
  cta,
  secondary,
}: {
  title: string;
  href: string;
  cta: string;
  secondary?: { href: string; label: string };
}) {
  return (
    <section
      aria-label="Next step"
      className="container-site mt-section flex flex-col items-start gap-6 border-t border-rule pt-12 md:flex-row md:items-center md:justify-between"
    >
      <p className="max-w-2xl text-h3">{title}</p>
      <div className="flex flex-wrap gap-3">
        {secondary && (
          <Button href={secondary.href} variant="ghost" size="lg">
            {secondary.label}
          </Button>
        )}
        <Button href={href} size="lg">
          {cta}
        </Button>
      </div>
    </section>
  );
}
