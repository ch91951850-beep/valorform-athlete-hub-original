import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { StripeModeBadge } from "@/components/StripeModeBadge";
import { ReprocessLatestWebhookButton } from "@/components/ReprocessLatestWebhookButton";
import { AdminTestReceiptButton } from "@/components/AdminTestReceiptButton";
import { AdminSelfTestCheckoutButton } from "@/components/AdminSelfTestCheckoutButton";
import { AdminSelfTestOutcomePanel } from "@/components/AdminSelfTestOutcomePanel";
import { WebhookReprocessAuditLog } from "@/components/WebhookReprocessAuditLog";
import { StripeWebhookStatus } from "@/components/StripeWebhookStatus";
import { WebhookReplayByIdForm } from "@/components/WebhookReplayByIdForm";
import { PurchaseAuditLogPanel } from "@/components/PurchaseAuditLogPanel";
import { EmailFailureAlertsBanner } from "@/components/EmailFailureAlertsBanner";
import { PriceAuditAlertsBanner } from "@/components/PriceAuditAlertsBanner";
import { StripePortalHealthCheck } from "@/components/StripePortalHealthCheck";
import { StripePaymentMethodsCheck } from "@/components/StripePaymentMethodsCheck";
import { PlanSwitchSmokeTestButton } from "@/components/PlanSwitchSmokeTestButton";
import { PlanSwitchHistoryView } from "@/components/PlanSwitchHistoryView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Calendar, 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search,
  Loader2,
  Shield,
  AlertTriangle,
  List,
  CalendarDays
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useTranslation } from "react-i18next";
import { AdminCalendarView } from "@/components/AdminCalendarView";

interface BookingWithProfile {
  id: string;
  user_id: string | null;
  guest_name?: string | null;
  guest_email?: string | null;
  guest_phone?: string | null;
  session_type: string;
  session_date: string;
  session_time: string;
  status: string;
  notes: string | null;
  created_at: string;
  user_email?: string;
  user_name?: string;
}

const sessionTypeLabels: Record<string, string> = {
  gym_training: "Gym Training",
  nutrition: "Nutrition",
  psychology: "Psychology",
  performance_diagnostic: "Performance Diagnostic",
  football_training: "Football Training",
  lactate_test: "Lactate Test",
  vo2_max: "VO2 Max",
  evaluation: "Performance Assessment",
  fat_analysis: "Fat Analysis",
  full_body_weight: "Full Body Weight",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-600 border-yellow-500/30",
  confirmed: "bg-green-500/20 text-green-600 border-green-500/30",
  cancelled: "bg-red-500/20 text-red-600 border-red-500/30",
  completed: "bg-blue-500/20 text-blue-600 border-blue-500/30",
};

const AdminDashboard = () => {
  const { t, i18n } = useTranslation();
  const { user } = useUserProfile();
  const [bookings, setBookings] = useState<BookingWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      checkAdminStatus();
    }
  }, [user]);

  const checkAdminStatus = async () => {
    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user?.id)
        .eq("role", "admin")
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Error checking admin status:", error);
      }
      
      setIsAdmin(!!data);
      
      if (data) {
        fetchAllBookings();
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error("Error checking admin status:", error);
      setIsAdmin(false);
      setLoading(false);
    }
  };

  const fetchAllBookings = async () => {
    try {
      const { data: bookingsData, error: bookingsError } = await supabase
        .from("session_bookings")
        .select("*")
        .order("session_date", { ascending: false });

      if (bookingsError) throw bookingsError;

      // Fetch user profiles for each booking
      const userIds = [...new Set((bookingsData?.map(b => b.user_id) || []).filter(Boolean))] as string[];
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("user_id, full_name")
        .in("user_id", userIds);

      // Get user emails from auth (if accessible via admin)
      const bookingsWithProfiles = bookingsData?.map(booking => {
        const profile = profilesData?.find(p => p.user_id === booking.user_id);
        return {
          ...booking,
          user_name: booking.guest_name || profile?.full_name || "Unknown",
        };
      }) || [];

      setBookings(bookingsWithProfiles);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    setUpdating(bookingId);
    try {
      const { error } = await supabase
        .from("session_bookings")
        .update({ status: newStatus })
        .eq("id", bookingId);

      if (error) throw error;

      // If confirming, send confirmation email
      if (newStatus === "confirmed") {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
          // Get user email from profiles or auth
          const { data: userData } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("user_id", booking.user_id)
            .single();

          // Send confirmation email
          try {
            await supabase.functions.invoke("send-booking-confirmation", {
              // The server looks up the recipient and details from the booking.
              body: { bookingId: booking.id },
            });
            console.log("Confirmation email sent");
          } catch (emailError) {
            console.error("Failed to send confirmation email:", emailError);
            // Don't fail the status update if email fails
          }
        }
      }

      setBookings(prev =>
        prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b)
      );
      toast.success(`Booking ${newStatus} successfully`);
    } catch (error) {
      console.error("Error updating booking:", error);
      const msg = (error as { message?: string } | null)?.message ?? "";
      toast.error(
        msg.includes("own booking")
          ? "You can't confirm your own booking. Another admin has to do it."
          : "Failed to update booking",
      );
    } finally {
      setUpdating(null);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.session_type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === "pending").length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    completed: bookings.filter(b => b.status === "completed").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main id="main-content">
        <div className="pt-32 pb-20 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <Card className="bg-card border-destructive">
              <CardContent className="pt-8 pb-8">
                <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  {t("admin.accessDenied") || "Access Denied"}
                </h1>
                <p className="text-muted-foreground">
                  {t("admin.noPermission") || "You don't have permission to access this page."}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                {t("admin.title") || "Admin Dashboard"}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild><Link to="/admin/maintenance">{{ en: "Website maintenance", de: "Website-Wartung", pl: "Konserwacja strony", nl: "Websiteonderhoud" }[i18n.language.slice(0, 2)] || "Website maintenance"}</Link></Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/email-health">Email Health</a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/email-log">Email Log</a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/payments">Payments</a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/catalog-health">Catalog Health</a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/orders">Orders Log</a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/self-test">Self-Test Log</a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/price-audit">Price Audit</a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href="/admin/security-events">Security Events</a>
              </Button>
            </div>
          </div>
          <EmailFailureAlertsBanner />
          <PriceAuditAlertsBanner />
          <div className="mb-6 grid md:grid-cols-2 gap-4 items-start">
            <StripeModeBadge />
            <StripeWebhookStatus />
            <ReprocessLatestWebhookButton />
            <WebhookReplayByIdForm />
            <StripePortalHealthCheck />
            <StripePaymentMethodsCheck autoRun />
            <PlanSwitchSmokeTestButton />
            <WebhookReprocessAuditLog />
            <AdminTestReceiptButton />
            <AdminSelfTestCheckoutButton />
          </div>

          <div className="mb-8">
            <AdminSelfTestOutcomePanel compact />
          </div>

          <div className="mb-8">
            <PurchaseAuditLogPanel />
          </div>

          <div className="mb-8">
            <PlanSwitchHistoryView />
          </div>










          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{t("admin.totalBookings") || "Total Bookings"}</p>
                    <p className="text-3xl font-bold text-foreground">{stats.total}</p>
                  </div>
                  <Calendar className="h-8 w-8 text-primary opacity-50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{t("booking.pending") || "Pending"}</p>
                    <p className="text-3xl font-bold text-yellow-500">{stats.pending}</p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-500 opacity-50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{t("booking.confirmed") || "Confirmed"}</p>
                    <p className="text-3xl font-bold text-green-500">{stats.confirmed}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{t("booking.completed") || "Completed"}</p>
                    <p className="text-3xl font-bold text-blue-500">{stats.completed}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-500 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* View Toggle Tabs */}
          <Tabs defaultValue="list" className="w-full">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <TabsList className="grid w-full md:w-auto grid-cols-2">
                <TabsTrigger value="list" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  {t("admin.listView") || "List View"}
                </TabsTrigger>
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  {t("admin.calendarView") || "Calendar View"}
                </TabsTrigger>
              </TabsList>
              
              {/* Filters - only show in list view */}
              <div className="flex flex-col md:flex-row gap-4 flex-1">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={t("admin.searchBookings") || "Search by name or session type..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder={t("admin.filterByStatus") || "Filter by status"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("admin.allStatuses") || "All Statuses"}</SelectItem>
                    <SelectItem value="pending">{t("booking.pending") || "Pending"}</SelectItem>
                    <SelectItem value="confirmed">{t("booking.confirmed") || "Confirmed"}</SelectItem>
                    <SelectItem value="completed">{t("booking.completed") || "Completed"}</SelectItem>
                    <SelectItem value="cancelled">{t("booking.cancelled") || "Cancelled"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* List View */}
            <TabsContent value="list">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-foreground">
                    {t("admin.allBookings") || "All Bookings"} ({filteredBookings.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {filteredBookings.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>{t("admin.noBookingsFound") || "No bookings found"}</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t("admin.client") || "Client"}</TableHead>
                            <TableHead>{t("booking.sessionType") || "Session Type"}</TableHead>
                            <TableHead>{t("booking.selectDate") || "Date"}</TableHead>
                            <TableHead>{t("booking.selectTime") || "Time"}</TableHead>
                            <TableHead>{t("admin.status") || "Status"}</TableHead>
                            <TableHead className="text-right">{t("admin.actions") || "Actions"}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredBookings.map((booking) => (
                            <TableRow key={booking.id}>
                              <TableCell className="font-medium">
                                {booking.user_name}
                                {booking.guest_email && (
                                  <span className="block text-xs font-normal text-muted-foreground">{booking.guest_email}</span>
                                )}
                                {booking.guest_phone && (
                                  <span className="block text-xs font-normal text-muted-foreground">{booking.guest_phone}</span>
                                )}
                              </TableCell>
                              <TableCell>
                                {sessionTypeLabels[booking.session_type] || booking.session_type}
                              </TableCell>
                              <TableCell>
                                {format(parseISO(booking.session_date), "MMM d, yyyy")}
                              </TableCell>
                              <TableCell>{booking.session_time}</TableCell>
                              <TableCell>
                                <Badge className={statusColors[booking.status]}>
                                  {booking.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  {booking.status === "pending" && (
                                    <>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-green-600 hover:text-green-700"
                                        onClick={() => updateBookingStatus(booking.id, "confirmed")}
                                        disabled={updating === booking.id}
                                      >
                                        {updating === booking.id ? (
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                          <CheckCircle className="h-4 w-4" />
                                        )}
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-red-600 hover:text-red-700"
                                        onClick={() => updateBookingStatus(booking.id, "cancelled")}
                                        disabled={updating === booking.id}
                                      >
                                        <XCircle className="h-4 w-4" />
                                      </Button>
                                    </>
                                  )}
                                  {booking.status === "confirmed" && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="text-blue-600 hover:text-blue-700"
                                      onClick={() => updateBookingStatus(booking.id, "completed")}
                                      disabled={updating === booking.id}
                                    >
                                      {updating === booking.id ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                      )}
                                      Complete
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Calendar View */}
            <TabsContent value="calendar">
              <AdminCalendarView 
                bookings={bookings} 
                onStatusUpdate={updateBookingStatus}
                updating={updating}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
