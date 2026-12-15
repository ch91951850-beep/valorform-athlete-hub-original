import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, addWeeks, subWeeks } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from "lucide-react";

interface BookingWithProfile {
  id: string;
  user_id: string | null;
  session_type: string;
  session_date: string;
  session_time: string;
  status: string;
  notes: string | null;
  created_at: string;
  user_name?: string;
}

const sessionTypeLabels: Record<string, string> = {
  gym_training: "Gym",
  nutrition: "Nutrition",
  psychology: "Psychology",
  performance_diagnostic: "Diagnostic",
  football_training: "Football",
  lactate_test: "Lactate",
  vo2_max: "VO2 Max",
  evaluation: "Assessment",
  fat_analysis: "Fat Analysis",
  full_body_weight: "Body Weight",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-600 border-yellow-500/30",
  confirmed: "bg-green-500/20 text-green-600 border-green-500/30",
  cancelled: "bg-red-500/20 text-red-600 border-red-500/30",
  completed: "bg-blue-500/20 text-blue-600 border-blue-500/30",
};

interface AdminCalendarViewProps {
  bookings: BookingWithProfile[];
  onBookingClick?: (booking: BookingWithProfile) => void;
  onStatusUpdate?: (bookingId: string, newStatus: string) => Promise<void>;
  updating?: string | null;
}

export const AdminCalendarView = ({ bookings, onBookingClick, onStatusUpdate, updating }: AdminCalendarViewProps) => {
  const { t } = useTranslation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week">("month");

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });

  const monthDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, BookingWithProfile[]>();
    bookings.forEach(booking => {
      const dateKey = booking.session_date;
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)!.push(booking);
    });
    return map;
  }, [bookings]);

  const navigatePrev = () => {
    if (view === "month") {
      setCurrentDate(subMonths(currentDate, 1));
    } else {
      setCurrentDate(subWeeks(currentDate, 1));
    }
  };

  const navigateNext = () => {
    if (view === "month") {
      setCurrentDate(addMonths(currentDate, 1));
    } else {
      setCurrentDate(addWeeks(currentDate, 1));
    }
  };

  const goToToday = () => setCurrentDate(new Date());

  const renderDayCell = (day: Date, isMonthView: boolean) => {
    const dateKey = format(day, "yyyy-MM-dd");
    const dayBookings = bookingsByDate.get(dateKey) || [];
    const isToday = isSameDay(day, new Date());
    const isCurrentMonth = isSameMonth(day, currentDate);

    return (
      <div
        key={dateKey}
        className={`
          ${isMonthView ? "min-h-[100px]" : "min-h-[200px]"}
          p-2 border border-border rounded-lg
          ${isCurrentMonth ? "bg-card" : "bg-muted/30"}
          ${isToday ? "ring-2 ring-primary" : ""}
        `}
      >
        <div className={`text-sm font-medium mb-1 ${isToday ? "text-primary" : isCurrentMonth ? "text-foreground" : "text-muted-foreground"}`}>
          {format(day, "d")}
        </div>
        <div className="space-y-1">
          {dayBookings.slice(0, isMonthView ? 3 : 10).map((booking) => (
            <div
              key={booking.id}
              onClick={() => onBookingClick?.(booking)}
              className={`
                text-xs p-1 rounded cursor-pointer hover:opacity-80 transition-opacity
                ${statusColors[booking.status]}
              `}
            >
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span className="truncate">
                  {booking.session_time.slice(0, 5)} - {sessionTypeLabels[booking.session_type] || booking.session_type}
                </span>
              </div>
              {!isMonthView && booking.user_name && (
                <div className="text-muted-foreground truncate mt-0.5">
                  {booking.user_name}
                </div>
              )}
            </div>
          ))}
          {dayBookings.length > (isMonthView ? 3 : 10) && (
            <div className="text-xs text-muted-foreground text-center">
              +{dayBookings.length - (isMonthView ? 3 : 10)} {t("admin.more") || "more"}
            </div>
          )}
        </div>
      </div>
    );
  };

  const weekDayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <CalendarIcon className="h-5 w-5 text-primary" />
            {t("admin.calendarView") || "Calendar View"}
          </CardTitle>
          
          <Tabs value={view} onValueChange={(v) => setView(v as "month" | "week")}>
            <TabsList>
              <TabsTrigger value="month">{t("admin.monthView") || "Month"}</TabsTrigger>
              <TabsTrigger value="week">{t("admin.weekView") || "Week"}</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Previous period" onClick={navigatePrev}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" aria-label="Next period" onClick={navigateNext}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              {t("admin.today") || "Today"}
            </Button>
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            {view === "month" 
              ? format(currentDate, "MMMM yyyy")
              : `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`
            }
          </h3>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDayNames.map((day) => (
            <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        {view === "month" ? (
          <div className="grid grid-cols-7 gap-2">
            {monthDays.map((day) => renderDayCell(day, true))}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day) => renderDayCell(day, false))}
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Badge className={statusColors.pending}>{t("booking.pending") || "Pending"}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusColors.confirmed}>{t("booking.confirmed") || "Confirmed"}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusColors.completed}>{t("booking.completed") || "Completed"}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusColors.cancelled}>{t("booking.cancelled") || "Cancelled"}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
