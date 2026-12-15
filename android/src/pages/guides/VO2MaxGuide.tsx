import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { ServiceFaq } from "@/components/ServiceFaq";
import { Button } from "@/components/ui/button";

const cooperTable = [
  { group: "men 20–29", excellent: "> 2800 m", good: "2400–2800 m", average: "2200–2399 m", poor: "< 2200 m" },
  { group: "women 20–29", excellent: "> 2300 m", good: "1900–2300 m", average: "1500–1899 m", poor: "< 1500 m" },
  { group: "men 30–39", excellent: "> 2700 m", good: "2300–2700 m", average: "1900–2299 m", poor: "< 1900 m" },
  { group: "women 30–39", excellent: "> 2200 m", good: "1700–2200 m", average: "1400–1699 m", poor: "< 1400 m" },
  { group: "men 40–49", excellent: "> 2500 m", good: "2100–2500 m", average: "1700–2099 m", poor: "< 1700 m" },
  { group: "women 40–49", excellent: "> 2000 m", good: "1500–2000 m", average: "1200–1499 m", poor: "< 1200 m" },
];

export default function VO2MaxGuide() {
  const { t } = useTranslation();
  const sections = t("auditPages.sections", { returnObjects: true }) as string[][];
  const faqs = t("servicePages.vo2Max.faqs", { returnObjects: true }) as Array<{ q: string; a: string }>;
  const title = t("auditPages.guideTitle");
  const description = t("auditPages.guideDescription");
  return (
    <div className="min-h-screen bg-background">
      <SEO title={title} description={description} path="/guides/vo2-max" ogType="article" jsonLd={[
        { "@context": "https://schema.org", "@type": "Article", headline: t("auditPages.guideH1"), description,
          author: { "@id": "https://valorform.com/#business" }, publisher: { "@id": "https://valorform.com/#business" },
          url: "https://valorform.com/guides/vo2-max" },
        { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })) }
      ]} />
      <Navigation />
      <main id="main-content" className="container mx-auto max-w-4xl px-4 pt-32 pb-20">
        <h1 className="text-4xl md:text-5xl font-bold mb-6">{t("auditPages.guideH1")}</h1>
        <p className="text-lg text-muted-foreground mb-10">{t("auditPages.guideIntro")}</p>
        {sections.map(([heading, text], index) => <section key={heading} className="mb-10">
          <h2 className="text-3xl font-bold mb-4">{heading}</h2>
          <p className="text-muted-foreground leading-relaxed">{text}</p>
          {index === 2 && <div className="border border-primary rounded-xl p-6 mt-5">
            <p className="font-semibold text-primary">{t("auditPages.formula")}</p>
            <p className="text-muted-foreground mt-3">{t("auditPages.example")}</p>
          </div>}
        </section>)}
        <section className="mb-10">
          <h2 className="text-3xl font-bold mb-4">{t("auditPages.tableTitle")}</h2>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr>{(t("auditPages.table", { returnObjects: true }) as string[]).map((label) => <th scope="col" key={label} className="p-3 text-left">{label}</th>)}</tr></thead>
            <tbody>{cooperTable.map((row) => <tr key={row.group} className="border-t border-border">
              <th scope="row" className="p-3 text-left">{t(`auditPages.${row.group.split(" ")[0]}`)} {row.group.split(" ")[1]}</th>
              {[row.excellent, row.good, row.average, row.poor].map((value, index) => <td key={index} className="p-3 text-muted-foreground">{value}</td>)}
            </tr>)}</tbody>
          </table></div>
        </section>
        <ServiceFaq title={t("servicePages.vo2Max.faqTitle")} items={faqs} idPrefix="vo2-guide" />
        <section className="border border-primary rounded-xl p-8 mt-8 text-center">
          <h2 className="text-2xl font-bold text-primary mb-3">{t("auditPages.guideCta")}</h2>
          <p className="text-muted-foreground mb-6">{t("auditPages.guideCtaBody")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild><Link to="/services/vo2-max">{t("localLanding.ctaVo2")}</Link></Button>
            <Button asChild variant="outline"><Link to="/services/lactate-test">{t("localLanding.ctaLactate")}</Link></Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
