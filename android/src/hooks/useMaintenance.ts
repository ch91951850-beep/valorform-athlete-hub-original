import { useQuery } from "@tanstack/react-query";
import { readMaintenance } from "@/lib/maintenance";

export const maintenanceQueryKey = ["site-maintenance"] as const;
export function useMaintenance() {
  return useQuery({ queryKey: maintenanceQueryKey, queryFn: readMaintenance, staleTime: 15_000, refetchInterval: 30_000, retry: false });
}