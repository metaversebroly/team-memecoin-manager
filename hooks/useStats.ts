import { useQuery } from "@tanstack/react-query";

interface TeamStats {
  id: string;
  total_deployed: number;
  total_realized_pnl: number;
  total_unrealized_pnl: number;
  total_pnl: number;
  wins_count: number;
  losses_count: number;
  active_launches_count: number;
  total_launches_count: number;
  closed_launches_count: number;
  win_rate: number;
  best_launch_id: string | null;
  updated_at: string;
}

interface LaunchWithPnL {
  id: string;
  tokenContract: string;
  tokenTicker: string | null;
  tokenName: string | null;
  status: string;
  launchedAt: string;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  totalSOLSpent: number;
  totalSOLReceived: number;
  currentValueSOL: number;
}

interface StatsResponse {
  teamStats: TeamStats;
  launches: LaunchWithPnL[];
}

/**
 * Hook to fetch team stats and launches with P&L from Supabase snapshots
 */
export function useStats() {
  return useQuery<StatsResponse>({
    queryKey: ["stats"],
    queryFn: async () => {
      const response = await fetch("/api/stats");
      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }
      const data = await response.json();
      if (typeof window !== 'undefined') {
        console.log("📊 Stats fetched:", {
          launchesCount: data.launches?.length || 0,
          launches: data.launches?.map((l: any) => ({
            id: l.id,
            tokenContract: l.tokenContract,
            totalPnL: l.totalPnL,
            totalSOLSpent: l.totalSOLSpent,
          })),
        });
      }
      return data;
    },
    // Refetch every 5 minutes (sync with cron)
    refetchInterval: false, // Disable auto-refresh, only manual via button
    staleTime: 0, // Always consider stale to allow manual refresh
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    placeholderData: (previousData) => previousData,
    retry: 1,
    retryDelay: 10000,
  });
}

/**
 * Hook to manually invalidate and refetch stats
 * Useful after adding a launch or refreshing P&L
 */
export function useStatsInvalidation() {
  const { queryClient } = require("@tanstack/react-query");
  return () => {
    queryClient.invalidateQueries({ queryKey: ["stats"] });
  };
}
