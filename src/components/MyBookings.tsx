import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { format, parseISO, isPast, isToday } from "date-fns";
import { Calendar, Clock, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Tables } from "@/integrations/supabase/types";

type Booking = Tables<"session_bookings">;

const sessionTypeLabels: Record<string, string> = {
  gym_training: "booking.gymTraining",
  nutrition: "booking.nutritionConsultation",
  psychology: "booking.psychologySession",
  performance_diagnostic: "booking.performanceDiagnostic",
  football_training: "booking.footballTraining",
  lactate_test: "booking.lactateTest",
  vo2_max: "booking.vo2Max",
  evaluation: "services.evaluation",
  fat_analysis: "services.fatAnalysis",
  full_body_weight: "services.fullBodyWeight",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-600 border-yellow-500/30",
  confirmed: "bg-green-500/20 text-green-600 border-green-500/30",
  cancelled: "bg-red-500/20 text-red-600 border-red-500/30",
  completed: "bg-blue-500/20 text-blue-600 border-blue-500/30",
};

export const MyBookings = () => {
  const { t } = useTranslation();
  const { user } = useUserProfile();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchBookings();
      
      // Set up real-time subscription for booking status changes
      const channel = supabase
        .channel('my-bookings-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'session_bookings',
            filter: `user_id=eq.${user.id}`
          },
          (payload) => {
            console.log('Booking change received:', payload);
            if (payload.eventType === 'INSERT') {
              if ((payload.new as Booking).status === 'awaiting_payment') return;
              setBookings(prev => [...prev, payload.new as Booking].sort(
                (a, b) => new Date(a.session_date).getTime() - new Date(b.session_date).getTime()
              ));
            } else if (payload.eventType === 'UPDATE') {
              // A paid booking appears here the moment its payment arrives.
              setBookings(prev =>
                prev.some(b => b.id === payload.new.id)
                  ? prev.map(b => b.id === payload.new.id ? payload.new as Booking : b)
                  : (payload.new as Booking).status === 'awaiting_payment' ? prev : [...prev, payload.new as Booking]
              );
              // Show toast notification for status changes
              const newBooking = payload.new as Booking;
              if (newBooking.status === 'confirmed') {
                toast.success(t("booking.confirmedNotification") || "Your booking has been confirmed!");
              } else if (newBooking.status === 'cancelled') {
                toast.info(t("booking.cancelledNotification") || "Your booking has been cancelled");
              }
            } else if (payload.eventType === 'DELETE') {
              setBookings(prev => prev.filter(b => b.id !== payload.old.id));
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, t]);

  const fetchBookings = async () => {
    try {
      const { data, error } = await supabase
        .from("session_bookings")
        .select("*")
        .eq("user_id", user?.id)
        // A time held during payment is not an appointment yet.
        .neq("status", "awaiting_payment")
        .order("session_date", { ascending: true });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error(t("booking.bookingFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    setCancelling(bookingId);
    try {
      const { error } = await supabase
        .from("session_bookings")
        .update({ status: "cancelled" })
        .eq("id", bookingId);

      if (error) throw error;
      
      setBookings(prev => 
        prev.map(b => b.id === bookingId ? { ...b, status: "cancelled" } : b)
      );
      toast.success(t("booking.cancelSuccess") || "Booking cancelled successfully");
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast.error(t("booking.bookingFailed"));
    } finally {
      setCancelling(null);
    }
  };

  const isUpcoming = (booking: Booking) => {
    const sessionDate = parseISO(booking.session_date);
    return !isPast(sessionDate) || isToday(sessionDate);
  };

  const upcomingBookings = bookings.filter(b => 
    isUpcoming(b) && b.status !== "cancelled" && b.status !== "completed"
  );
  
  const pastBookings = bookings.filter(b => 
    !isUpcoming(b) || b.status === "cancelled" || b.status === "completed"
  );

  if (loading) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Calendar className="h-5 w-5 text-primary" />
          {t("booking.myBookings")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {bookings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>{t("booking.noBookings")}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Upcoming Sessions */}
            {upcomingBookings.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                  {t("dashboard.upcomingSessions")}
                </h3>
                <div className="space-y-3">
                  {upcomingBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="p-4 bg-background rounded-lg border border-border"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-foreground">
                          {t(sessionTypeLabels[booking.session_type] || booking.session_type)}
                        </h4>
                        <Badge className={statusColors[booking.status]}>
                          {t(`booking.${booking.status}`)}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(parseISO(booking.session_date), "PPP")}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {booking.session_time}
                        </span>
                      </div>
                      {booking.notes && (
                        <p className="text-sm text-muted-foreground mb-3 italic">
                          "{booking.notes}"
                        </p>
                      )}
                      {booking.status === "pending" && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              disabled={cancelling === booking.id}
                            >
                              {cancelling === booking.id ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                              ) : (
                                <X className="h-4 w-4 mr-1" />
                              )}
                              {t("booking.cancel")}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t("booking.cancelConfirmTitle") || "Cancel Booking?"}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t("booking.cancelConfirmDesc") || "Are you sure you want to cancel this booking? This action cannot be undone."}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t("booking.cancel")}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleCancel(booking.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                {t("booking.confirmCancel") || "Yes, Cancel"}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Past Sessions */}
            {pastBookings.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                  {t("booking.pastSessions") || "Past Sessions"}
                </h3>
                <div className="space-y-3">
                  {pastBookings.slice(0, 5).map((booking) => (
                    <div
                      key={booking.id}
                      className="p-4 bg-background/50 rounded-lg border border-border opacity-75"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-foreground">
                          {t(sessionTypeLabels[booking.session_type] || booking.session_type)}
                        </h4>
                        <Badge className={statusColors[booking.status]}>
                          {t(`booking.${booking.status}`)}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(parseISO(booking.session_date), "PPP")}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {booking.session_time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
