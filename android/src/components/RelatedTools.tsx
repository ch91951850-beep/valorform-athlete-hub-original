import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toolsForService } from "@/lib/tools/registry";

interface RelatedToolsProps {
  /** Service slug as used in /services/<slug> and in the tool registry. */
  serviceSlug: string;
}

/**
 * Internal-linking block: surfaces the free calculators that belong to a
 * service page so clients find the tools hub from every service.
 */
export const RelatedTools = ({ serviceSlug }: RelatedToolsProps) => {
  const { t } = useTranslation();
  const tools = toolsForService(serviceSlug);
  if (tools.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-12" aria-labelledby={`tools-${serviceSlug}`}>
      <h2 id={`tools-${serviceSlug}`} className="text-2xl md:text-3xl font-bold text-foreground mb-2">
        {t("tools.relatedToolsTitle")}
      </h2>
      <p className="text-muted-foreground mb-6">{t("tools.relatedToolsBody")}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            to={`/tools/${tool.slug}`}
            className="rounded-xl border border-border bg-card p-5 hover:border-primary transition-colors"
          >
            <span className="text-2xl" aria-hidden="true">{tool.icon}</span>
            <h3 className="mt-2 font-bold text-foreground">{t(`tools.items.${tool.slug}.name`)}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t(`tools.items.${tool.slug}.tagline`)}</p>
          </Link>
        ))}
      </div>
      <Link to="/tools" className="mt-6 inline-block text-sm text-primary hover:underline">
        {t("tools.seeAll")}
      </Link>
    </section>
  );
};

export default RelatedTools;
