import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { CalendarIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";

interface SessionBookingProps {
  trigger?: React.ReactNode;
}

const timeSlots = [
  "08:00", "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
];

export const SessionBooking = ({ trigger }: SessionBookingProps) => {
  const { t, i18n } = useTranslation();
  const { user } = useUserProfile();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string>("");
  const [sessionType, setSessionType] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const sessionTypes = [
    { value: "gym_training", label: t("booking.gymTraining") },
    { value: "nutrition", label: t("booking.nutritionConsultation") },
    { value: "psychology", label: t("booking.psychologySession") },
    { value: "performance_diagnostic", label: t("booking.performanceDiagnostic") },
    { value: "football_training", label: t("booking.footballTraining") },
    { value: "lactate_test", label: t("booking.lactateTest") },
    { value: "vo2_max", label: t("booking.vo2Max") },
  ];

  const handleSubmit = async () => {
    if (!user) {
      toast.error(t("booking.loginRequired"));
      return;
    }

    if (!date || !time || !sessionType) {
      toast.error(t("booking.fillAllFields"));
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.from("session_bookings").insert({
        user_id: user.id,
        session_type: sessionType,
        session_date: format(date, "yyyy-MM-dd"),
        session_time: time,
        notes: notes || null,
        language: i18n.language?.slice(0, 2) || "en",
      }).select().single();

      if (error) throw error;

      // Send booking notification email
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("user_id", user.id)
          .single();

        await supabase.functions.invoke("send-booking-notification", {
          body: {
            bookingId: data.id,
            userEmail: user.email,
            userName: profile?.full_name || user.email?.split("@")[0],
            sessionType: sessionType,
            sessionDate: format(date, "yyyy-MM-dd"),
            sessionTime: time,
            notes: notes || undefined,
            language: i18n.language,
          },
        });
      } catch (emailError) {
        console.error("Failed to send notification email:", emailError);
        // Don't fail the booking if email fails
      }

      toast.success(t("booking.bookingSuccess"));
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(t("booking.bookingFailed"));
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDate(undefined);
    setTime("");
    setSessionType("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <CalendarIcon className="h-4 w-4 mr-2" />
            {t("booking.bookSession")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("booking.title")}</DialogTitle>
          <DialogDescription>{t("booking.description")}</DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* Session Type */}
          <div className="space-y-2">
            <Label htmlFor="session-type">{t("booking.sessionType")}</Label>
            <Select value={sessionType} onValueChange={setSessionType}>
              <SelectTrigger id="session-type">
                <SelectValue placeholder={t("booking.selectType")} />
              </SelectTrigger>
              <SelectContent>
                {sessionTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Picker */}
          <div className="space-y-2">
            <Label>{t("booking.selectDate")}</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : t("booking.pickDate")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) =>
                    date < new Date() || date.getDay() === 0
                  }
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Time Picker */}
          <div className="space-y-2">
            <Label htmlFor="session-time">{t("booking.selectTime")}</Label>
            <Select value={time} onValueChange={setTime}>
              <SelectTrigger id="session-time">
                <Clock className="mr-2 h-4 w-4" />
                <SelectValue placeholder={t("booking.pickTime")} />
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map((slot) => (
                  <SelectItem key={slot} value={slot}>
                    {slot}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">{t("booking.notes")}</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("booking.notesPlaceholder")}
              className="min-h-[80px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("booking.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? t("booking.booking") : t("booking.confirmBooking")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
