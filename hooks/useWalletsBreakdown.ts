import { useQuery } from "@tanstack/react-query";

interface WalletBreakdown {
  walletId: string;
  walletAddress: string;
  walletLabel: string;
  walletType: string;
  totalSOLSpent: number;
  totalSOLReceived: number;
  totalRealizedPnL: number;
  totalUnrealizedPnL: number;
  totalPnL: number;
  launchesCount: number;
  bestLaunchPnL: number;
  worstLaunchPnL: number;
}

interface WalletsBreakdownResponse {
  wallets: WalletBreakdown[];
}

/**
 * Hook to fetch wallets breakdown with aggregated P&L
 */
export function useWalletsBreakdown() {
  return useQuery<WalletsBreakdownResponse>({
    queryKey: ["wallets-breakdown"],
    queryFn: async () => {
      const response = await fetch("/api/wallets/breakdown");
      if (!response.ok) {
        throw new Error("Failed to fetch wallets breakdown");
      }
      return response.json();
    },
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}
