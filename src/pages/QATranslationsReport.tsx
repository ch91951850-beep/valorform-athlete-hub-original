import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Trash2 } from "lucide-react";

interface Issue {
  id: string;
  lang: string;
  route: string;
  selector?: string;
  textSnippet?: string;
  note: string;
  createdAt: string;
}

const STORAGE_KEY = "qa_translation_issues";

const QATranslationsReport = () => {
  const [issues, setIssues] = useState<Issue[]>([]);

  useEffect(() => {
    try {
      setIssues(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
    } catch {
      setIssues([]);
    }
  }, []);

  const grouped = issues.reduce<Record<string, Record<string, Issue[]>>>(
    (acc, i) => {
      acc[i.lang] = acc[i.lang] || {};
      acc[i.lang][i.route] = acc[i.lang][i.route] || [];
      acc[i.lang][i.route].push(i);
      return acc;
    },
    {}
  );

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

  const clearAll = () => {
    if (!confirm("Delete all logged issues?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setIssues([]);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content" className="container mx-auto px-4 pt-28 pb-16 max-w-4xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Translation QA Report</h1>
          <p className="text-muted-foreground">
            Issues logged via the QA panel — grouped by language and route.
            Use the floating <strong>QA Mode</strong> button on any page to log
            new issues; they're stored locally in your browser.
          </p>
          <div className="flex gap-2 mt-4">
            <Button onClick={exportJson} disabled={issues.length === 0}>
              <Download className="h-4 w-4 mr-2" /> Export JSON ({issues.length})
            </Button>
            <Button
              variant="outline"
              onClick={clearAll}
              disabled={issues.length === 0}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" /> Clear all
            </Button>
          </div>
        </header>

        {issues.length === 0 && (
          <Card className="p-8 text-center text-muted-foreground">
            No issues logged yet. Open any page, switch language, and use the
            floating <strong>QA Mode</strong> button to flag translation
            problems.
          </Card>
        )}

        {Object.entries(grouped).map(([lang, routes]) => (
          <section key={lang} className="mb-8">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Badge>{lang.toUpperCase()}</Badge>
              <span className="text-muted-foreground text-sm font-normal">
                {Object.values(routes).flat().length} issues
              </span>
            </h2>
            <div className="space-y-3">
              {Object.entries(routes).map(([route, items]) => (
                <Card key={route} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <code className="text-sm font-semibold text-primary">{route}</code>
                    <Badge variant="outline">{items.length}</Badge>
                  </div>
                  <ul className="space-y-2">
                    {items.map((i) => (
                      <li key={i.id} className="text-sm border-l-2 border-primary/40 pl-3">
                        {i.selector && (
                          <p className="font-mono text-xs text-muted-foreground">
                            {i.selector}
                          </p>
                        )}
                        {i.textSnippet && (
                          <p className="italic text-muted-foreground">
                            "{i.textSnippet}"
                          </p>
                        )}
                        <p>{i.note}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(i.createdAt).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
};

export default QATranslationsReport;
