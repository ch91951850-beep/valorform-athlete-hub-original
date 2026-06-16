import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";

interface ModeInfo {
  mode: "live" | "test" | "unknown";
  webhookSecretConfigured: boolean;
}

export const StripeModeBadge = () => {
  const [info, setInfo] = useState<ModeInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.functions.invoke("stripe-mode-check")
      .then(({ data, error }) => { if (!error) setInfo(data as ModeInfo); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Badge variant="outline"><Loader2 className="h-3 w-3 animate-spin mr-1" /> Stripe…</Badge>;
  if (!info) return null;

  const live = info.mode === "live";
  const ok = info.webhookSecretConfigured;
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant={live ? "default" : "secondary"} className={live ? "bg-green-600 hover:bg-green-600" : "bg-amber-500 hover:bg-amber-500 text-white"}>
        Stripe: {info.mode.toUpperCase()}
      </Badge>
      <Badge variant="outline" className={ok ? "border-green-600 text-green-700" : "border-red-600 text-red-700"}>
        {ok ? <ShieldCheck className="h-3 w-3 mr-1" /> : <ShieldAlert className="h-3 w-3 mr-1" />}
        Webhook secret {ok ? "set" : "missing"}
      </Badge>
    </div>
  );
};
