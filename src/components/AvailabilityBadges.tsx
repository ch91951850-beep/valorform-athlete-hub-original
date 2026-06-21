import { Badge } from "@/components/ui/badge";
import { MapPin, Wifi } from "lucide-react";

/**
 * Shared "Munich in-person" / "Online available" badge row.
 * Used on /view-plans and every individual service page so users
 * can see at a glance where a service is delivered.
 */
export const AvailabilityBadges = ({
  inPerson = true,
  online = false,
  align = "start",
  className,
}: {
  inPerson?: boolean;
  online?: boolean;
  align?: "start" | "center";
  className?: string;
}) => (
  <div
    data-testid="availability-badges"
    className={`flex flex-wrap gap-2 ${align === "center" ? "justify-center" : "justify-start"} ${className ?? ""}`}
  >
    {inPerson && (
      <Badge variant="secondary" className="gap-1">
        <MapPin className="h-3 w-3" /> Munich &amp; surrounding areas · In-person
      </Badge>
    )}
    {online && (
      <Badge variant="outline" className="gap-1">
        <Wifi className="h-3 w-3" /> Online available
      </Badge>
    )}
  </div>
);

export default AvailabilityBadges;
