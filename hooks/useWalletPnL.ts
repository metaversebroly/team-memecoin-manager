import { useQuery } from "@tanstack/react-query";

interface WalletLaunchPnL {
  launchId: string;
  tokenTicker: string | null;
  tokenName: string | null;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  launchedAt: string;
  status: string;
}

interface WalletAggregatedPnL {
  totalSOLSpent: number;
  totalSOLReceived: number;
  totalRealizedPnL: number;
  totalUnrealizedPnL: number;
  totalPnL: number;
  launchesCount: number;
  launches: WalletLaunchPnL[];
}

/**
 * Hook to fetch aggregated P&L for a specific wallet
 */
export function useWalletPnL(walletId: string) {
  return useQuery<WalletAggregatedPnL>({
    queryKey: ["wallet-pnl", walletId],
    queryFn: async () => {
      const response = await fetch(`/api/wallets/${walletId}/pnl`);
      if (!response.ok) {
        throw new Error("Failed to fetch wallet P&L");
      }
      return response.json();
    },
    enabled: !!walletId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}
