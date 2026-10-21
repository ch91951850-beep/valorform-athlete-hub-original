import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Loader2, ExternalLink, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Props = {
  retryRunId?: string;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
  onCreated?: (result: { selfTestRunId?: string; sessionId?: string; url?: string }) => void;
};

export const AdminSelfTestCheckoutButton = ({ retryRunId, defaultName, defaultEmail, defaultPhone, onCreated }: Props) => {
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(defaultName || "Admin Self-Test");
  const [email, setEmail] = useState(defaultEmail || "");
  const [phone, setPhone] = useState(defaultPhone || "+49 170 0000000");
  const [url, setUrl] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setUrl(null);
    try {
      const { data, error } = await supabase.functions.invoke("admin-create-test-checkout", {
        body: { customerEmail: email || undefined, customerName: name, customerPhone: phone, retryRunId },
      });
      if (error) throw error;
      if (!data?.url) throw new Error("No checkout URL returned");
      setUrl(data.url);
      onCreated?.({ selfTestRunId: data.selfTestRunId, sessionId: data.sessionId, url: data.url });
      toast.success("€1 test checkout created — opening Stripe…");
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Failed to create test checkout");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <CreditCard className="h-5 w-5 text-primary" /> Run €1 end-to-end self-test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Creates a real €1 Stripe Checkout session. Pay it (or refund yourself afterwards) to verify the full flow:
          webhook → purchases row → admin + client confirmation emails → on-page confirmation card.
          Below the €5 threshold, so no processing fee is added.
        </p>
        <div className="grid sm:grid-cols-3 gap-2">
          <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><Label>Email</Label><Input placeholder="defaults to your admin email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        </div>
        <Button onClick={run} disabled={busy}>
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : retryRunId ? <RotateCcw className="mr-2 h-4 w-4" /> : <CreditCard className="mr-2 h-4 w-4" />}
          {retryRunId ? "Retry self-test checkout" : "Create €1 self-test checkout"}
        </Button>
        {url && (
          <div className="text-xs p-3 rounded border border-green-500/40 bg-green-500/5 break-all">
            <div className="flex items-center gap-2 font-semibold mb-1">
              <ExternalLink className="h-3 w-3" /> Checkout link (opened in new tab)
            </div>
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline">{url}</a>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
