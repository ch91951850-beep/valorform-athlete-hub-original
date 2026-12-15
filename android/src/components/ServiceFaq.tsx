import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export type FaqItem = { q: string; a: string };

interface ServiceFaqProps {
  title?: string;
  items: FaqItem[];
  idPrefix: string;
}

/**
 * Reusable service-page FAQ block with FAQPage JSON-LD schema so Google can
 * pull answers into rich search snippets. Accepts a fixed list of Q&A items.
 * Answers are always in the HTML (collapsed ones are only hidden), so they stay
 * readable in the page source.
 */
export function ServiceFaq({ title, items, idPrefix }: ServiceFaqProps) {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t("reviewsAndFaq.serviceFaq.defaultTitle");
  return (
    <section
      className="max-w-4xl mx-auto mt-12 px-4"
      style={{ contentVisibility: "auto", containIntrinsicSize: "1000px" } as React.CSSProperties}
    >
      <h2 className="text-3xl font-bold mb-6 text-foreground">{resolvedTitle}</h2>
      <Accordion type="single" collapsible className="w-full space-y-3">
        {items.map((f, i) => (
          <AccordionItem
            key={i}
            value={`${idPrefix}-${i}`}
            className="bg-card border border-border rounded-lg px-6"
          >
            <AccordionTrigger className="text-left text-foreground hover:text-primary">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground leading-relaxed">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          })}
        </script>
      </Helmet>
    </section>
  );
}

export default ServiceFaq;
