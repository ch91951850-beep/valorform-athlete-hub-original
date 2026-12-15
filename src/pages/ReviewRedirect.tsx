import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import SEO from "@/components/SEO";

const GOOGLE_REVIEW_URL = "https://g.page/r/CSRwnO7PQ77MEBM/review";

const ReviewRedirect = () => {
  const { t } = useTranslation();

  useEffect(() => {
    window.location.replace(GOOGLE_REVIEW_URL);
  }, []);

  return (
    <>
      <SEO
        title={t("reviewsAndFaq.reviewRedirect.seoTitle")}
        description={t("reviewsAndFaq.reviewRedirect.seoDescription")}
        path="/review"
        noindex
      />
      <main id="main-content" className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-semibold">{t("reviewsAndFaq.reviewRedirect.heading")}</h1>
          <p className="text-muted-foreground">
            {t("reviewsAndFaq.reviewRedirect.redirectText")}{" "}
            <a
              href={GOOGLE_REVIEW_URL}
              className="text-primary underline"
              rel="noopener noreferrer"
            >
              {t("reviewsAndFaq.reviewRedirect.linkText")}
            </a>
            .
          </p>
        </div>
      </main>
    </>
  );
};

export default ReviewRedirect;
