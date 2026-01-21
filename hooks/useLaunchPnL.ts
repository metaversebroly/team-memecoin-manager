import { useQuery } from "@tanstack/react-query";
import { calculateLaunchPnL, calculateGlobalPnL } from "@/lib/calculations/transaction-pnl";
import type { Launch, Wallet } from "@/types";

/**
 * Hook to fetch and cache P&L for a single launch
 * Auto-refreshes every 5 minutes (reduced to avoid rate limits)
 */
export function useLaunchPnL(
  launch: Launch,
  wallets: Wallet[]
) {
  const walletsMap = new Map(wallets.map(w => [w.id, w]));

  return useQuery({
    queryKey: ['launch-pnl', launch.id],
    queryFn: () => calculateLaunchPnL(launch, walletsMap),
    
    // Refetch every 5 minutes (reduced from 60s to avoid Helius rate limit)
    refetchInterval: 5 * 60000,
    staleTime: 3 * 60000,
    
    // Disable refetch on window focus (prevents excessive API calls)
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    
    // Only fetch for active launches
    enabled: launch.status === 'active' && wallets.length > 0,
    
    // Keep previous data while refetching (prevents flicker)
    placeholderData: (previousData) => previousData,
    
    // Reduce retries to avoid hitting rate limit
    retry: 1,
    retryDelay: 10000
  });
}

/**
 * Hook to fetch P&L for all active launches
 * Returns array of launch P&Ls
 */
export function useAllLaunchesPnL(
  launches: Launch[],
  wallets: Wallet[]
) {
  const walletsMap = new Map(wallets.map(w => [w.id, w]));
  
  const activeLaunches = launches.filter(l => l.status === 'active');

  return useQuery({
    queryKey: ['all-launches-pnl', activeLaunches.map(l => l.id).join(',')],
    queryFn: async () => {
      const results = await Promise.all(
        activeLaunches.map(launch => calculateLaunchPnL(launch, walletsMap))
      );
      
      return results;
    },
    refetchInterval: 5 * 60000,
    staleTime: 3 * 60000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    enabled: activeLaunches.length > 0 && wallets.length > 0,
    placeholderData: (previousData) => previousData,
    retry: 1,
    retryDelay: 10000
  });
}

/**
 * Hook to calculate global P&L across all launches
 */
export function useGlobalPnL(
  launches: Launch[],
  wallets: Wallet[]
) {
  const walletsMap = new Map(wallets.map(w => [w.id, w]));

  return useQuery({
    queryKey: ['global-pnl'],
    queryFn: () => calculateGlobalPnL(launches, walletsMap),
    refetchInterval: 5 * 60000,
    staleTime: 3 * 60000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    enabled: launches.length > 0 && wallets.length > 0,
    placeholderData: (previousData) => previousData,
    retry: 1,
    retryDelay: 10000
  });
}
