import { Accordion } from "@/components/ui/Accordion";
import type { Faq } from "@/lib/content/types";
import { JsonLd } from "@/lib/seo/JsonLd";

/** FAQs as an accessible accordion, with FAQPage structured data (brief §5.4, §11). */
export function FaqList({
  faqs,
  title = "Questions",
  id = "faqs",
}: {
  faqs: Faq[];
  title?: string;
  id?: string;
}) {
  if (!faqs.length) return null;
  return (
    <section aria-labelledby={id} className="grid-site gap-y-10 py-section">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer.join(" ") },
          })),
        }}
      />
      <h2 id={id} className="col-span-full text-h2 lg:col-span-4">
        {title}
      </h2>
      <div className="col-span-full lg:col-span-8">
        <Accordion
          name={id}
          exclusive
          items={faqs.map((f, i) => ({
            id: `${id}-${i}`,
            title: f.question,
            content: f.answer.map((p, j) => (
              <p key={j} className="mt-2 first:mt-0">
                {p}
              </p>
            )),
          }))}
        />
      </div>
    </section>
  );
}
