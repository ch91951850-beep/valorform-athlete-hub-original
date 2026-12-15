import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { ResendReceiptButton } from "@/components/ResendReceiptButton";
import { Loader2, RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";

type PurchaseRow = {
  id: string;
  display_id: string | null;
  created_at: string;
  user_email: string;
  customer_name: string | null;
  customer_phone: string | null;
  amount_cents: number;
  currency: string;
  billing_mode: string;
  status: string;
  stripe_session_id: string | null;
  receipt_email_sent_at: string | null;
  last_receipt_resent_at: string | null;
};

type EmailLogRow = {
  recipient_email: string;
  template_name: string;
  status: string;
  created_at: string;
  error_message: string | null;
  message_id: string | null;
};

const AdminOrdersLog = () => {
  const [searchParams] = useSearchParams();
  const [rows, setRows] = useState<PurchaseRow[]>([]);
  const [emails, setEmails] = useState<Record<string, EmailLogRow | undefined>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(searchParams.get("search") || "");

  const load = async () => {
    setLoading(true);
    const { data: purchases, error } = await supabase
      .from("purchases")
      .select("id, display_id, created_at, user_email, customer_name, customer_phone, amount_cents, currency, billing_mode, status, stripe_session_id, receipt_email_sent_at, last_receipt_resent_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }
    const list = (purchases ?? []) as PurchaseRow[];
    setRows(list);

    // Pull latest email_send_log row per recipient (best-effort match by email + receipt template)
    const recipients = Array.from(new Set(list.map((p) => p.user_email).filter(Boolean)));
    if (recipients.length) {
      const { data: logs } = await supabase
        .from("email_send_log")
        .select("recipient_email, template_name, status, created_at, error_message, message_id")
        .in("recipient_email", recipients)
        .in("template_name", ["purchase-receipt-client", "purchase-receipt-admin"])
        .order("created_at", { ascending: false })
        .limit(1000);
      const latest: Record<string, EmailLogRow> = {};
      for (const l of (logs ?? []) as EmailLogRow[]) {
        const k = `${l.recipient_email}|${l.template_name}`;
        if (!latest[k]) latest[k] = l;
      }
      setEmails(latest);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = rows.filter((r) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      r.user_email?.toLowerCase().includes(q) ||
      r.display_id?.toLowerCase().includes(q) ||
      r.customer_name?.toLowerCase().includes(q) ||
      r.customer_phone?.toLowerCase().includes(q) ||
      r.stripe_session_id?.toLowerCase().includes(q)
    );
  });

  const fmtMoney = (cents: number, cur: string) =>
    `${(cents / 100).toFixed(2)} ${cur.toUpperCase()}`;
  const fmtDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString() : "—";

  const statusBadge = (status: string | undefined, sentAt: string | null) => {
    if (status === "sent") return <Badge className="bg-green-600">Sent</Badge>;
    if (status === "dlq" || status === "failed" || status === "bounced") return <Badge variant="destructive">{status}</Badge>;
    if (status === "suppressed") return <Badge className="bg-yellow-500">Suppressed</Badge>;
    if (sentAt) return <Badge className="bg-green-600">Sent</Badge>;
    return <Badge variant="outline">Pending</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-6 gap-4">
            <h1 className="text-4xl font-bold text-foreground">Orders Log</h1>
            <Button variant="outline" onClick={load} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              <span className="ml-2">Refresh</span>
            </Button>
          </div>

          <Card className="mb-4">
            <CardHeader>
              <CardTitle>Filter</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="Search by order ID, email, name, phone or session ID"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Client receipt</TableHead>
                      <TableHead>Admin email</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading && (
                      <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading…</TableCell></TableRow>
                    )}
                    {!loading && filtered.length === 0 && (
                      <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No orders found.</TableCell></TableRow>
                    )}
                    {filtered.map((r) => {
                      const clientLog = emails[`${r.user_email}|purchase-receipt-client`];
                      const adminLog = emails[`receipt@valorfom.com|purchase-receipt-admin`];
                      return (
                        <TableRow key={r.id}>
                          <TableCell className="font-mono text-xs">
                            <div className="font-semibold">{r.display_id ?? r.id.slice(0, 8)}</div>
                            <div className="text-muted-foreground">{r.billing_mode}</div>
                          </TableCell>
                          <TableCell className="text-sm">{fmtDate(r.created_at)}</TableCell>
                          <TableCell className="text-sm">
                            <div>{r.customer_name || "—"}</div>
                            <div className="text-muted-foreground">{r.user_email}</div>
                            {r.customer_phone && <div className="text-muted-foreground">{r.customer_phone}</div>}
                          </TableCell>
                          <TableCell className="text-sm">{fmtMoney(r.amount_cents, r.currency)}</TableCell>
                          <TableCell className="text-xs">
                            <div className="flex items-center gap-2 mb-1">
                              {statusBadge(clientLog?.status, r.receipt_email_sent_at)}
                            </div>
                            <div className="text-muted-foreground">{fmtDate(clientLog?.created_at ?? r.receipt_email_sent_at)}</div>
                            {clientLog?.error_message && (
                              <div className="text-destructive mt-1 max-w-xs truncate" title={clientLog.error_message}>{clientLog.error_message}</div>
                            )}
                          </TableCell>
                          <TableCell className="text-xs">
                            <div className="flex items-center gap-2 mb-1">
                              {statusBadge(adminLog?.status, null)}
                            </div>
                            <div className="text-muted-foreground">{fmtDate(adminLog?.created_at ?? null)}</div>
                          </TableCell>
                          <TableCell>
                            <ResendReceiptButton
                              purchaseId={r.id}
                              stripeSessionId={r.stripe_session_id ?? undefined}
                              className="flex flex-col gap-2"
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminOrdersLog;
