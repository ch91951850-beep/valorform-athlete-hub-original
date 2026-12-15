import { lazy, Suspense, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { useMaintenance } from "@/hooks/useMaintenance";
import { maintenanceExempt } from "@/lib/maintenance";

const Maintenance = lazy(() => import("@/pages/Maintenance"));
export function MaintenanceGate({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { data, isPending } = useMaintenance();
  if (maintenanceExempt(pathname)) return <>{children}</>;
  if (isPending) return <div className="min-h-screen bg-background" />;
  // If status cannot be read, don't strand visitors or an owner behind an unconfirmed outage.
  if (!data?.enabled) return <>{children}</>;
  return <Suspense fallback={<div className="min-h-screen bg-background" />}><Maintenance status={data} /></Suspense>;
}