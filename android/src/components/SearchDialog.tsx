import { useState, useEffect, useMemo } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fold, loadSearchIndex, queryTokens, scrollToHeading, searchPages, type SearchPage } from "@/lib/siteSearch";

/** Words of a result that match the query are shown in bold. */
const Highlighted = ({ text, tokens }: { text: string; tokens: string[] }) => (
  <>
    {text.split(/(\s+)/).map((word, i) =>
      tokens.some((token) => fold(word).includes(token)) ? (
        <strong key={i} className="font-semibold text-primary group-data-[selected=true]:text-inherit group-data-[selected=true]:underline">{word}</strong>
      ) : (
        word
      ),
    )}
  </>
);

export const SearchDialog = ({ initialOpen = false }: { initialOpen?: boolean }) => {
  const [open, setOpen] = useState(initialOpen);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<SearchPage[] | null>(null);
  const [loading, setLoading] = useState(false);
  const lang = (i18n.language || "en").split("-")[0];

  // The page texts are downloaded the first time search is opened.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    loadSearchIndex(lang)
      .then((data) => { if (!cancelled) setPages(data); })
      .catch(() => { if (!cancelled) setPages(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [open, lang]);

  // Keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const searchItems = useMemo(() => [
    // Pages
    { group: t("search.pages"), label: t("nav.home"), path: "/" },
    { group: t("search.pages"), label: t("nav.viewPlans"), path: "/view-plans" },
    { group: t("search.pages"), label: t("nav.caseStudy"), path: "/reviews" },
    { group: t("search.pages"), label: t("nav.whatAreWeDoing"), path: "/areas-of-expertise" },
    // Categories
    { group: t("search.categories"), label: t("nav.fitnessEnthusiasts"), path: "/categories/normal-people" },
    { group: t("search.categories"), label: t("nav.eliteAthletes"), path: "/categories/elite-athletes" },
    { group: t("search.categories"), label: t("nav.footballTraining"), path: "/categories/football-training" },
    // Services
    { group: t("search.services"), label: t("services.evaluation"), path: "/services/evaluation" },
    { group: t("search.services"), label: t("services.fatAnalysis"), path: "/services/fat-analysis" },
    { group: t("search.services"), label: t("services.footballTraining"), path: "/services/football-training" },
    { group: t("search.services"), label: t("services.fullBodyWeight"), path: "/services/full-body-weight" },
    { group: t("search.services"), label: t("services.gymTraining"), path: "/services/gym-training" },
    { group: t("search.services"), label: t("services.lactateTest"), path: "/services/lactate-test" },
    { group: t("search.services"), label: t("services.nutrition"), path: "/services/nutrition" },
    { group: t("search.services"), label: t("services.performanceDiagnostic"), path: "/services/performance-diagnostic" },
    { group: t("search.services"), label: t("services.psychology"), path: "/services/psychology" },
    { group: t("search.services"), label: t("services.vo2Max"), path: "/services/vo2-max" },
    // Account
    { group: t("search.account"), label: t("auth.login"), path: "/login" },
    { group: t("search.account"), label: t("nav.dashboard"), path: "/dashboard" },
    { group: t("search.account"), label: t("nav.settings"), path: "/settings" },
    { group: t("search.account"), label: t("checkout.title"), path: "/checkout" },
  ], [t]);

  const tokens = useMemo(() => queryTokens(query), [query]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof searchItems>();
    searchItems.forEach((item) => {
      if (tokens.length && !tokens.every((token) => fold(item.label).includes(token))) return;
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group)!.push(item);
    });
    return map;
  }, [searchItems, tokens]);

  const hits = useMemo(() => (pages && tokens.length ? searchPages(pages, query) : []), [pages, tokens, query]);

  const handleSelect = (path: string, heading?: string) => {
    setOpen(false);
    setQuery("");
    navigate(path);
    if (heading) scrollToHeading(heading);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        className="text-primary hover:text-primary/80"
        aria-label={t("search.placeholder")}
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} shouldFilter={false}>
        <CommandInput placeholder={t("search.placeholder")} value={query} onValueChange={setQuery} />
        <CommandList className="max-h-[min(70vh,32rem)]">
          {tokens.length > 0 && loading && !pages ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{t("search.loading")}</p>
          ) : (
            <CommandEmpty>{t("search.noResults")}</CommandEmpty>
          )}
          {Array.from(groups.entries()).map(([group, items]) => (
            <CommandGroup key={group} heading={group}>
              {items.map((item) => (
                <CommandItem
                  key={item.path}
                  value={`link:${item.path}`}
                  onSelect={() => handleSelect(item.path)}
                >
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          {hits.length > 0 && (
            <CommandGroup heading={t("search.content")}>
              {hits.map((hit, i) => (
                <CommandItem
                  key={`${hit.path}#${i}`}
                  value={`hit:${i}:${hit.path}`}
                  onSelect={() => handleSelect(hit.path, hit.heading)}
                  className="group flex flex-col items-start gap-0.5"
                >
                  <span className="text-sm font-medium">
                    <Highlighted text={hit.title} tokens={tokens} />
                    {hit.heading && (
                      <span className="text-muted-foreground group-data-[selected=true]:text-inherit"> › <Highlighted text={hit.heading} tokens={tokens} /></span>
                    )}
                  </span>
                  {hit.snippet && (
                    <span className="text-xs text-muted-foreground group-data-[selected=true]:text-inherit line-clamp-2">
                      <Highlighted text={hit.snippet} tokens={tokens} />
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
};
