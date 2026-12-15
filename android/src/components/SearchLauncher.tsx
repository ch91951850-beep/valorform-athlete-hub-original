import { lazy, Suspense, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

const SearchDialog = lazy(() => import("@/components/SearchDialog").then((m) => ({ default: m.SearchDialog })));

/** The search button. The search window itself downloads on first use (click or Ctrl/Cmd+K). */
export function SearchLauncher() {
  const { t } = useTranslation();
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (active) return;
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setActive(true);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [active]);

  const button = (
    <Button variant="ghost" size="icon" onClick={() => setActive(true)} className="text-primary hover:text-primary/80" aria-label={t("search.placeholder")}>
      <Search className="h-5 w-5" aria-hidden="true" />
    </Button>
  );
  if (!active) return button;
  return <Suspense fallback={button}><SearchDialog initialOpen /></Suspense>;
}

export default SearchLauncher;
