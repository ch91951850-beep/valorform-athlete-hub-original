import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MailCheck, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const AdminTestReceiptButton = () => {
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("Test Client (verification)");
  const [email, setEmail] = useState("test.client@example.com");
  const [phone, setPhone] = useState("+49 170 1234567");
  const [result, setResult] = useState<{ ok: boolean; status: number; idempotencyKey?: string } | null>(null);

  const run = async () => {
    setBusy(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("admin-send-test-receipt", {
        body: { customerEmail: email, customerName: name, customerPhone: phone },
      });
      if (error) throw error;
      setResult({ ok: !!data.ok, status: data.status, idempotencyKey: data.idempotencyKey });
      if (data.ok) toast.success("Test confirmation email queued to startupidea2026@gmail.com");
      else toast.error(`Send returned ${data.status}`);
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Send failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <MailCheck className="h-5 w-5 text-primary" /> Send test confirmation email
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Sends a sample purchase-receipt-admin email to <strong>startupidea2026@gmail.com</strong> with
          the client's name, email and phone so you can verify the confirmation flow works end-to-end.
        </p>
        <div className="grid sm:grid-cols-3 gap-2">
          <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><Label>Email</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        </div>
        <Button onClick={run} disabled={busy}>
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MailCheck className="mr-2 h-4 w-4" />}
          Send test confirmation
        </Button>
        {result && (
          <div className={`text-xs font-mono p-3 rounded border ${result.ok ? "border-green-500/40 bg-green-500/5" : "border-destructive/40 bg-destructive/5"}`}>
            <div>Status: {result.ok ? "OK" : "FAILED"} ({result.status})</div>
            {result.idempotencyKey && <div>Idempotency: {result.idempotencyKey}</div>}
            <div className="mt-1 text-muted-foreground">Check inbox + Admin → Email Log to verify delivery.</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
