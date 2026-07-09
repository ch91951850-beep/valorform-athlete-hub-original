import { useEffect } from "react";
import SEO from "@/components/SEO";

const GOOGLE_REVIEW_URL = "https://g.page/r/CSRwnO7PQ77MEBM/review";

const ReviewRedirect = () => {
  useEffect(() => {
    window.location.replace(GOOGLE_REVIEW_URL);
  }, []);

  return (
    <>
      <SEO
        title="Leave a Review | Valorform"
        description="Share your data-driven training experience with Valorform on Google Reviews."
        path="/review"
        noindex
      />
      <main className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-semibold">Opening Google Reviews…</h1>
          <p className="text-muted-foreground">
            If you are not redirected automatically,{" "}
            <a
              href={GOOGLE_REVIEW_URL}
              className="text-primary underline"
              rel="noopener noreferrer"
            >
              click here to leave your Valorform review
            </a>
            .
          </p>
        </div>
      </main>
    </>
  );
};

export default ReviewRedirect;
