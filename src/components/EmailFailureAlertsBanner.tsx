import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Alert = {
  id: string;
  template_name: string | null;
  recipient_email: string | null;
  error_message: string | null;
  alerted_at: string;
};

export const EmailFailureAlertsBanner = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    supabase
      .from("email_failure_alerts")
      .select("id, template_name, recipient_email, error_message, alerted_at")
      .gte("alerted_at", since)
      .order("alerted_at", { ascending: false })
      .limit(10)
      .then(({ data }) => setAlerts((data ?? []) as Alert[]));
  }, []);

  if (alerts.length === 0) return null;

  return (
    <Card className="mb-6 border-destructive/40 bg-destructive/10">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-destructive">
              {alerts.length} email delivery failure{alerts.length > 1 ? "s" : ""} in the last 7 days
            </p>
            <ul className="mt-2 text-sm space-y-1 max-h-48 overflow-auto">
              {alerts.map((a) => (
                <li key={a.id} className="text-muted-foreground">
                  <span className="font-mono text-xs">{new Date(a.alerted_at).toLocaleString()}</span>
                  {" — "}
                  <span className="text-foreground">{a.template_name}</span>
                  {" → "}{a.recipient_email}
                  {a.error_message && <span className="text-destructive"> · {a.error_message}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
