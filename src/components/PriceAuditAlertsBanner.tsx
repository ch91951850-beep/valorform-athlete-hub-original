import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type Alert = {
  id: string;
  detected_at: string;
  label: string;
  price_id: string;
  intended_cents: number;
  live_cents: number | null;
  live_currency: string | null;
};

export const PriceAuditAlertsBanner = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    supabase
      .from("price_audit_alerts")
      .select("id, detected_at, label, price_id, intended_cents, live_cents, live_currency")
      .eq("acknowledged", false)
      .order("detected_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setAlerts((data ?? []) as Alert[]));
  }, []);

  const ack = async () => {
    const ids = alerts.map((a) => a.id);
    if (ids.length === 0) return;
    await supabase
      .from("price_audit_alerts")
      .update({ acknowledged: true, acknowledged_at: new Date().toISOString() })
      .in("id", ids);
    setAlerts([]);
  };

  if (alerts.length === 0) return null;

  return (
    <Card className="mb-6 border-destructive/40 bg-destructive/10">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-destructive">
              {alerts.length} unacknowledged Stripe price mismatch{alerts.length > 1 ? "es" : ""}
            </p>
            <ul className="mt-2 text-sm space-y-1 max-h-48 overflow-auto">
              {alerts.slice(0, 5).map((a) => (
                <li key={a.id} className="text-muted-foreground">
                  <span className="font-mono text-xs">{new Date(a.detected_at).toLocaleString()}</span>
                  {" — "}
                  <span className="text-foreground">{a.label}</span>
                  {": intended €"}{(a.intended_cents / 100).toFixed(2)}
                  {", live "}
                  {a.live_cents != null ? `${(a.live_cents / 100).toFixed(2)} ${(a.live_currency ?? "").toUpperCase()}` : "—"}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <Button asChild size="sm" variant="outline">
                <Link to="/admin/price-audit"><ExternalLink className="w-3 h-3 mr-1" />Open price audit</Link>
              </Button>
              <Button onClick={ack} size="sm" variant="ghost">Acknowledge all</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
