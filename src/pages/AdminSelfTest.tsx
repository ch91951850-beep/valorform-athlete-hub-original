import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { AdminSelfTestCheckoutButton } from "@/components/AdminSelfTestCheckoutButton";
import { AdminSelfTestOutcomePanel } from "@/components/AdminSelfTestOutcomePanel";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Loader2, ShieldAlert } from "lucide-react";

const AdminSelfTest = () => {
  const { user, loading } = useUserProfile();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate("/login"); return; }
    supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [user, loading, navigate]);

  if (loading || isAdmin === null) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background"><Navigation /><div className="pt-32 px-4"><Card className="mx-auto max-w-xl border-destructive"><CardContent className="p-8 text-center"><ShieldAlert className="mx-auto mb-3 h-10 w-10 text-destructive" /><h1 className="text-2xl font-bold">Access denied</h1></CardContent></Card></div><Footer /></div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Self-Test Checkout Log</h1>
            <p className="text-muted-foreground">Last 10 self-test runs with webhook, receipt email, confirmation card, failures, and retry status.</p>
          </div>
          <AdminSelfTestCheckoutButton onCreated={() => setRefreshKey((k) => k + 1)} />
          <div key={refreshKey}><AdminSelfTestOutcomePanel /></div>
        </div>
      </div>
      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default AdminSelfTest;