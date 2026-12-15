import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { ATHLETIC_PACKS, FOOTBALL_PACKS, TEST_PRICES } from "@/data/prices";

interface PriceRow {
  nameKey: string;
  price: number;
  noteKey: string;
  path: string;
}

/** Single appointments with a fixed price, exactly as on the service pages. */
export const PRICE_ROWS: { groupKey: string; rows: PriceRow[] }[] = [
  {
    groupKey: "priceTable.groups.tests",
    rows: [
      { nameKey: "priceTable.rows.bodyComp", price: TEST_PRICES.bodyComp, noteKey: "priceTable.notes.perAppointment", path: "/services/full-body-weight" },
      { nameKey: "priceTable.rows.fatAnalysis", price: TEST_PRICES.fatAnalysis, noteKey: "priceTable.notes.withReport", path: "/services/fat-analysis" },
      { nameKey: "priceTable.rows.evaluation", price: TEST_PRICES.evaluation, noteKey: "priceTable.notes.perAppointment", path: "/services/evaluation" },
      { nameKey: "priceTable.rows.lactate", price: TEST_PRICES.lactate, noteKey: "priceTable.notes.withZones", path: "/services/lactate-test" },
      { nameKey: "priceTable.rows.vo2", price: TEST_PRICES.vo2, noteKey: "priceTable.notes.withZones", path: "/services/vo2-max" },
      { nameKey: "priceTable.rows.lactateVo2", price: TEST_PRICES.lactateVo2, noteKey: "priceTable.notes.combo", path: "/services/vo2-max" },
      { nameKey: "priceTable.rows.perfDiag", price: TEST_PRICES.perfDiag, noteKey: "priceTable.notes.perAppointment", path: "/services/performance-diagnostic" },
      { nameKey: "priceTable.rows.psychology", price: TEST_PRICES.psychology, noteKey: "priceTable.notes.perSession", path: "/services/psychology" },
    ],
  },
  {
    groupKey: "priceTable.groups.football",
    rows: [
      { nameKey: "priceTable.rows.footballSolo", price: FOOTBALL_PACKS.solo[0].price, noteKey: "priceTable.notes.session45", path: "/services/football-training" },
      { nameKey: "priceTable.rows.footballDual", price: FOOTBALL_PACKS.dual[0].price, noteKey: "priceTable.notes.session45", path: "/services/football-training" },
      { nameKey: "priceTable.rows.footballTrio", price: FOOTBALL_PACKS.trio[0].price, noteKey: "priceTable.notes.session45", path: "/services/football-training" },
      { nameKey: "priceTable.rows.footballStriker", price: FOOTBALL_PACKS.striker[0].price, noteKey: "priceTable.notes.session45", path: "/services/football-training" },
    ],
  },
  {
    groupKey: "priceTable.groups.athletic",
    rows: [
      { nameKey: "priceTable.rows.athleticSolo", price: ATHLETIC_PACKS.solo[0].price, noteKey: "priceTable.notes.perSession", path: "/categories/athletic-training" },
      { nameKey: "priceTable.rows.athleticDual", price: ATHLETIC_PACKS.dual[0].price, noteKey: "priceTable.notes.perSession", path: "/categories/athletic-training" },
      { nameKey: "priceTable.rows.athleticTrio", price: ATHLETIC_PACKS.trio[0].price, noteKey: "priceTable.notes.perSession", path: "/categories/athletic-training" },
    ],
  },
];

/** Offer data for the price page: only the fixed prices listed in the table, in EUR. */
export function priceOffersJsonLd(t: TFunction) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: t("priceTable.heading"),
    itemListElement: PRICE_ROWS.flatMap((group) =>
      group.rows.map((row) => ({
        "@type": "Offer",
        name: t(row.nameKey),
        price: String(row.price),
        priceCurrency: "EUR",
        url: `https://valorform.com${row.path}`,
        availability: "https://schema.org/InStock",
        seller: { "@type": "LocalBusiness", name: "Valorform" },
      })),
    ),
  };
}

const TERM_KEYS = ["minimumTerm", "notice", "singleCancel", "refunds", "late", "coachingIncludes", "testIncludes", "payment"] as const;

/** Price table and plain-language terms shown at the top of the price page. */
export function PriceOverview() {
  const { t } = useTranslation();
  const { formatPrice } = useCurrencyFormat();

  return (
    <div className="max-w-4xl mx-auto mb-20 space-y-10">
      <section aria-labelledby="price-table-heading">
        <h2 id="price-table-heading" className="text-3xl md:text-4xl font-bold text-primary mb-3 text-center">
          {t("priceTable.heading")}
        </h2>
        <p className="text-muted-foreground text-center mb-6">{t("priceTable.intro")}</p>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm md:text-base">
            <caption className="sr-only">{t("priceTable.heading")}</caption>
            <thead className="bg-card text-foreground">
              <tr>
                <th scope="col" className="p-3">{t("priceTable.columns.service")}</th>
                <th scope="col" className="p-3 whitespace-nowrap">{t("priceTable.columns.price")}</th>
                <th scope="col" className="p-3 hidden sm:table-cell">{t("priceTable.columns.note")}</th>
              </tr>
            </thead>
            {PRICE_ROWS.map((group) => (
              <tbody key={group.groupKey}>
                <tr className="bg-primary/10">
                  <th scope="colgroup" colSpan={3} className="p-3 text-foreground">{t(group.groupKey)}</th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.nameKey} className="border-t border-border">
                    <th scope="row" className="p-3 font-normal">
                      <Link to={row.path} className="text-foreground underline underline-offset-4 hover:text-primary">{t(row.nameKey)}</Link>
                      <span className="block sm:hidden text-sm text-muted-foreground mt-1">{t(row.noteKey)}</span>
                    </th>
                    <td className="p-3 font-bold text-primary whitespace-nowrap">{formatPrice(row.price)}</td>
                    <td className="p-3 text-muted-foreground hidden sm:table-cell">{t(row.noteKey)}</td>
                  </tr>
                ))}
              </tbody>
            ))}
            <tbody>
              <tr className="bg-primary/10">
                <th scope="colgroup" colSpan={3} className="p-3 text-foreground">{t("priceTable.groups.coaching")}</th>
              </tr>
              {(["coachingPlans", "teamTraining"] as const).map((key) => (
                <tr key={key} className="border-t border-border">
                  <th scope="row" className="p-3 font-normal text-foreground">
                    {t(`priceTable.rows.${key}`)}
                    <Link to="/contact" className="block sm:hidden text-sm underline underline-offset-4 mt-1 text-primary">{t("priceTable.askPrice")}</Link>
                  </th>
                  <td className="p-3 font-bold text-primary whitespace-nowrap">{t("priceTable.onRequest")}</td>
                  <td className="p-3 text-muted-foreground hidden sm:table-cell">
                    <Link to="/contact" className="underline underline-offset-4 hover:text-primary">{t("priceTable.askPrice")}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground mt-3">{t("priceTable.packsNote")}</p>
        <p className="text-sm mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/blog/vo2max-test-cost" className="text-primary underline underline-offset-4">{t("priceTable.answerVo2")}</Link>
          <Link to="/blog/performance-diagnostics-cost" className="text-primary underline underline-offset-4">{t("priceTable.answerDiagnostic")}</Link>
        </p>
      </section>

      <section aria-labelledby="plain-terms-heading" className="rounded-lg border-2 border-primary/60 bg-card p-6 md:p-8">
        <h2 id="plain-terms-heading" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
          {t("priceTable.terms.heading")}
        </h2>
        <dl className="space-y-3">
          {TERM_KEYS.map((key) => (
            <div key={key} className="sm:grid sm:grid-cols-[14rem_1fr] sm:gap-4">
              <dt className="font-semibold text-foreground">{t(`priceTable.terms.${key}.label`)}</dt>
              <dd className="text-muted-foreground">{t(`priceTable.terms.${key}.text`)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-muted-foreground">
          {t("priceTable.terms.fullTermsLead")}{" "}
          <Link to="/terms" className="text-primary underline underline-offset-4">{t("priceTable.terms.fullTermsLink")}</Link>
        </p>
      </section>
    </div>
  );
}
