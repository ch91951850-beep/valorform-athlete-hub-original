import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { benchmarksForService } from "@/lib/benchmarks/registry";

interface Props {
  /** Service slug as used in /services/<slug> and in the benchmark registry. */
  serviceSlug: string;
}

/**
 * Internal-linking block: surfaces the benchmark/standards tables that belong
 * to a service so clients can compare their numbers straight from the service page.
 */
export const RelatedBenchmarks = ({ serviceSlug }: Props) => {
  const { t } = useTranslation();
  const list = benchmarksForService(serviceSlug);
  if (list.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-12" aria-labelledby={`benchmarks-${serviceSlug}`}>
      <h2
        id={`benchmarks-${serviceSlug}`}
        className="text-2xl md:text-3xl font-bold text-foreground mb-2"
      >
        {t("benchmarks.relatedTitle")}
      </h2>
      <p className="text-muted-foreground mb-6">{t("benchmarks.relatedBody")}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((b) => (
          <Link
            key={b.slug}
            to={`/benchmarks/${b.slug}`}
            className="rounded-xl border border-border bg-card p-5 hover:border-primary transition-colors"
          >
            <span className="text-2xl" aria-hidden="true">{b.icon}</span>
            <h3 className="mt-2 font-bold text-foreground">{t(`benchmarks.items.${b.slug}.name`)}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t(`benchmarks.items.${b.slug}.tagline`)}</p>
          </Link>
        ))}
      </div>
      <Link to="/benchmarks" className="mt-6 inline-block text-sm text-primary hover:underline">
        {t("benchmarks.seeAll")}
      </Link>
    </section>
  );
};

export default RelatedBenchmarks;
