import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Flag, Download, Trash2, X } from "lucide-react";
import { toast } from "sonner";

const QA_ROUTES = [
  { path: "/", label: "Home" },
  { path: "/areas-of-expertise", label: "Areas of Expertise" },
  { path: "/view-plans", label: "View Plans" },
  { path: "/categories/normal-people", label: "Fitness Enthusiasts" },
  { path: "/categories/elite-athletes", label: "Elite Athletes" },
  { path: "/categories/football-training", label: "Football Training" },
  { path: "/services/evaluation", label: "Service: Evaluation" },
  { path: "/services/fat-analysis", label: "Service: Fat Analysis" },
  { path: "/services/football-training", label: "Service: Football" },
  { path: "/services/full-body-weight", label: "Service: Full Body" },
  { path: "/services/gym-training", label: "Service: Gym" },
  { path: "/services/lactate-test", label: "Service: Lactate" },
  { path: "/services/nutrition", label: "Service: Nutrition" },
  { path: "/services/performance-diagnostic", label: "Service: Diagnostic" },
  { path: "/services/psychology", label: "Service: Psychology" },
  { path: "/services/vo2-max", label: "Service: VO2 Max" },
  { path: "/reviews", label: "Case Studies" },
  { path: "/imprint", label: "Imprint" },
  { path: "/terms", label: "Terms" },
  { path: "/cookies", label: "Cookies" },
];

const QA_LANGS = ["en", "de", "nl"] as const;
type QALang = (typeof QA_LANGS)[number];
const STORAGE_KEY = "qa_translation_issues";
const SESSION_KEY = "qa_session_active";

interface Issue {
  id: string;
  lang: QALang;
  route: string;
  selector?: string;
  textSnippet?: string;
  note: string;
  createdAt: string;
}

const langLabel: Record<QALang, string> = {
  en: "English",
  de: "Deutsch",
  nl: "Nederlands",
};

export const QATranslationsPanel = () => {
  const { i18n, t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [active, setActive] = useState<boolean>(
    () => sessionStorage.getItem(SESSION_KEY) === "1"
  );
  const [issues, setIssues] = useState<Issue[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });
  const [note, setNote] = useState("");
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<{ selector: string; text: string } | null>(
    null
  );

  const currentLang = (i18n.language?.slice(0, 2) || "en") as QALang;
  const routeIndex = useMemo(
    () => QA_ROUTES.findIndex((r) => r.path === location.pathname),
    [location.pathname]
  );

  // Persist issues
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
  }, [issues]);

  // Persist active state
  useEffect(() => {
    sessionStorage.setItem(SESSION_KEY, active ? "1" : "0");
  }, [active]);

  // Element picker — overlay click → capture selector + text
  useEffect(() => {
    if (!picking) return;
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:2147483646;cursor:crosshair;background:rgba(255,165,0,0.08);";
    document.body.appendChild(overlay);

    const onClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      overlay.style.display = "none";
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      overlay.style.display = "";
      if (el) {
        const tag = el.tagName.toLowerCase();
        const cls = (el.className || "").toString().split(" ").filter(Boolean).slice(0, 2).join(".");
        const selector = cls ? `${tag}.${cls}` : tag;
        const text = (el.innerText || el.textContent || "").trim().slice(0, 120);
        setPicked({ selector, text });
        toast.success("Element captured");
      }
      setPicking(false);
    };
    overlay.addEventListener("click", onClick, { capture: true });
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPicking(false);
      }
    };
    document.addEventListener("keydown", onEsc);
    return () => {
      overlay.removeEventListener("click", onClick, { capture: true } as any);
      document.removeEventListener("keydown", onEsc);
      overlay.remove();
    };
  }, [picking]);

  const setLang = async (l: QALang) => {
    await i18n.changeLanguage(l);
  };

  const goRoute = (delta: number) => {
    const next = (routeIndex < 0 ? 0 : routeIndex) + delta;
    const target = QA_ROUTES[Math.max(0, Math.min(QA_ROUTES.length - 1, next))];
    navigate(target.path);
  };

  const jumpTo = (path: string) => navigate(path);

  const addIssue = () => {
    if (!note.trim() && !picked) {
      toast.error("Add a note or pick an element first");
      return;
    }
    const issue: Issue = {
      id: crypto.randomUUID(),
      lang: currentLang,
      route: location.pathname,
      selector: picked?.selector,
      textSnippet: picked?.text,
      note: note.trim() || "(no note)",
      createdAt: new Date().toISOString(),
    };
    setIssues((p) => [issue, ...p]);
    setNote("");
    setPicked(null);
    toast.success(`Issue logged (${langLabel[currentLang]})`);
  };

  const deleteIssue = (id: string) =>
    setIssues((p) => p.filter((i) => i.id !== id));

  const clearAll = () => {
    if (confirm("Delete all logged issues?")) setIssues([]);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(issues, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qa-translations-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const issuesForRoute = issues.filter(
    (i) => i.route === location.pathname && i.lang === currentLang
  );

  if (!active) {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={() => setActive(true)}
        className="fixed bottom-8 right-24 z-[2147483645] shadow-lg"
      >
        <Flag className="h-4 w-4 mr-1" /> {t("qaMode.button")}
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 left-6 z-[2147483645] w-[360px] max-h-[80vh] overflow-y-auto p-4 shadow-2xl border-2 border-primary/40 bg-card/95 backdrop-blur">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Flag className="h-4 w-4 text-primary" />
          <h2 className="font-bold text-sm">Translation QA</h2>
          <Badge variant="secondary" className="text-[10px]">
            {issues.length} total
          </Badge>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7"
          onClick={() => setActive(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-3 text-xs">
        {/* Language */}
        <div>
          <p className="text-muted-foreground mb-1">Language</p>
          <div className="flex gap-1">
            {QA_LANGS.map((l) => (
              <Button
                key={l}
                size="sm"
                variant={currentLang === l ? "default" : "outline"}
                className="flex-1 h-7 text-xs"
                onClick={() => setLang(l)}
              >
                {l.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>

        {/* Route navigation */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-muted-foreground">
              Page {Math.max(0, routeIndex) + 1} / {QA_ROUTES.length}
            </p>
            <Badge variant="outline" className="text-[10px]">
              {issuesForRoute.length} on this page
            </Badge>
          </div>
          <Select value={location.pathname} onValueChange={jumpTo}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {QA_ROUTES.map((r) => (
                <SelectItem key={r.path} value={r.path} className="text-xs">
                  {r.label} <span className="text-muted-foreground">— {r.path}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-1 mt-1">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 h-7"
              onClick={() => goRoute(-1)}
              disabled={routeIndex <= 0}
            >
              <ChevronLeft className="h-3 w-3 mr-1" /> Prev
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 h-7"
              onClick={() => goRoute(1)}
              disabled={routeIndex >= QA_ROUTES.length - 1}
            >
              Next <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        </div>

        {/* Issue capture */}
        <div className="border-t border-border pt-3">
          <p className="text-muted-foreground mb-1">Mark a translation issue</p>
          <Button
            size="sm"
            variant={picking ? "destructive" : "outline"}
            className="w-full h-7 text-xs mb-2"
            onClick={() => setPicking((p) => !p)}
          >
            {picking ? "Cancel pick (Esc)" : "Pick element on page"}
          </Button>
          {picked && (
            <div className="bg-muted/50 rounded p-2 mb-2 text-[11px]">
              <p className="font-mono opacity-70">{picked.selector}</p>
              <p className="italic line-clamp-2">"{picked.text}"</p>
            </div>
          )}
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What's wrong? (e.g. 'still in English', 'wrong word', 'missing translation')"
            className="text-xs min-h-[60px]"
          />
          <Button
            size="sm"
            className="w-full h-8 text-xs mt-2"
            onClick={addIssue}
          >
            <Flag className="h-3 w-3 mr-1" /> Log issue ({currentLang.toUpperCase()})
          </Button>
        </div>

        {/* Issues for current page */}
        {issuesForRoute.length > 0 && (
          <div className="border-t border-border pt-3">
            <p className="text-muted-foreground mb-1">
              Issues on this page ({langLabel[currentLang]})
            </p>
            <div className="space-y-2">
              {issuesForRoute.map((i) => (
                <div
                  key={i.id}
                  className="bg-muted/40 rounded p-2 text-[11px] flex justify-between gap-2"
                >
                  <div className="min-w-0">
                    {i.selector && (
                      <p className="font-mono opacity-60 truncate">{i.selector}</p>
                    )}
                    {i.textSnippet && (
                      <p className="italic line-clamp-1">"{i.textSnippet}"</p>
                    )}
                    <p className="text-foreground">{i.note}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 shrink-0"
                    onClick={() => deleteIssue(i.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Export / clear */}
        <div className="border-t border-border pt-3 flex gap-1">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 h-7 text-xs"
            onClick={exportJson}
            disabled={issues.length === 0}
          >
            <Download className="h-3 w-3 mr-1" /> Export
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 h-7 text-xs text-destructive"
            onClick={clearAll}
            disabled={issues.length === 0}
          >
            <Trash2 className="h-3 w-3 mr-1" /> Clear
          </Button>
        </div>

        <Link
          to="/qa-translations"
          className="block text-center text-[11px] text-muted-foreground hover:text-primary"
        >
          Open full QA report →
        </Link>
      </div>
    </Card>
  );
};
