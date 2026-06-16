import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Mail, Download, Loader2 } from "lucide-react";

interface Props {
  purchaseId?: string;
  stripeSessionId?: string;
  className?: string;
}

export const ResendReceiptButton = ({ purchaseId, stripeSessionId, className }: Props) => {
  const [busy, setBusy] = useState<"resend" | "download" | null>(null);

  const body = purchaseId ? { purchase_id: purchaseId } : { stripe_session_id: stripeSessionId };

  const resend = async () => {
    setBusy("resend");
    try {
      const { data, error } = await supabase.functions.invoke("resend-purchase-confirmation", { body });
      if (error) throw error;
      if ((data as { error?: string })?.error === "rate_limited") {
        const w = (data as { retryAfterSeconds?: number }).retryAfterSeconds || 60;
        toast.info(`Already sent recently. Try again in ~${Math.ceil(w / 60)} min.`);
        return;
      }
      toast.success("Confirmation email re-sent. Check your inbox.");
    } catch (e) {
      console.error(e);
      toast.error("Could not resend confirmation. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const download = async () => {
    setBusy("download");
    try {
      const { data, error } = await supabase.functions.invoke("generate-invoice-pdf", { body });
      if (error) throw error;
      const url = (data as { url?: string })?.url;
      if (!url) throw new Error("no url");
      window.open(url, "_blank", "noopener");
    } catch (e) {
      console.error(e);
      toast.error("Could not generate invoice PDF.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={className ?? "flex flex-wrap gap-2"}>
      <Button variant="outline" size="sm" onClick={resend} disabled={busy !== null}>
        {busy === "resend" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
        Resend confirmation email
      </Button>
      <Button variant="outline" size="sm" onClick={download} disabled={busy !== null}>
        {busy === "download" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
        Download invoice (PDF)
      </Button>
    </div>
  );
};
