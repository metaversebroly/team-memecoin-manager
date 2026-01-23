"use client";

import { useQuery } from "@tanstack/react-query";
import { useStore } from "@/lib/store";
import { truncateAddress } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface LaunchWalletsExpandedProps {
  launchId: string;
  walletIds: string[];
}

interface WalletPnLData {
  walletId: string;
  walletAddress: string;
  walletLabel: string;
  walletType: string;
  totalSOLSpent: number;
  totalSOLReceived: number;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  totalPnLPercentage: number;
  roiMultiple: number;
  currentTokenValueSOL: number;
  buyTransactionCount: number;
  sellTransactionCount: number;
  calculatedAt: string | null;
}

async function fetchWalletsPnL(launchId: string): Promise<WalletPnLData[]> {
  const response = await fetch(`/api/launches/${launchId}/wallets-pnl`);
  if (!response.ok) {
    throw new Error("Failed to fetch wallets P&L");
  }
  const data = await response.json();
  return data.wallets || [];
}

export function LaunchWalletsExpanded({ launchId, walletIds }: LaunchWalletsExpandedProps) {
  const wallets = useStore((state) => state.wallets);

  // Fetch P&L data for wallets in this launch
  const { data: walletsPnL, isLoading, error } = useQuery({
    queryKey: ["launch-wallets-pnl", launchId],
    queryFn: () => fetchWalletsPnL(launchId),
    staleTime: 30000, // 30 seconds
  });

  // Get wallets for this launch
  const launchWallets = wallets.filter((w) => walletIds.includes(w.id));

  if (launchWallets.length === 0) {
    return (
      <div className="px-4 py-2 text-sm text-muted-foreground">
        No wallets found for this launch
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="px-4 py-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading P&L data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-2 text-sm text-destructive">
        Error loading P&L data. Please try again.
      </div>
    );
  }

  // Create a map of wallet_id -> P&L data
  const pnlMap = new Map(
    (walletsPnL || []).map((w: WalletPnLData) => [w.walletId, w])
  );

  return (
    <div className="px-4 py-3 space-y-2">
      <div className="text-xs font-medium text-muted-foreground mb-2">
        Wallets Used ({launchWallets.length}):
      </div>
      <div className="space-y-2">
        {launchWallets.map((wallet) => {
          const pnl = pnlMap.get(wallet.id);
          const hasPnL = pnl && (pnl.totalSOLSpent > 0 || pnl.totalPnL !== 0);

          return (
            <div
              key={wallet.id}
              className="flex items-center justify-between py-2 px-3 rounded-md bg-muted/50 border"
            >
              <div className="flex items-center gap-2 flex-1">
                <span className="font-medium text-sm">{wallet.label}</span>
                <Badge variant="outline" className="text-xs">
                  {wallet.type}
                </Badge>
                <span className="text-xs font-mono text-muted-foreground">
                  {truncateAddress(wallet.address, 4)}
                </span>
              </div>
              
              {hasPnL ? (
                <div className="flex items-center gap-4 text-sm">
                  <div className="text-right">
                    <div
                      className={`font-semibold ${
                        pnl.totalPnL >= 0 ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {pnl.totalPnL >= 0 ? "+" : ""}
                      {pnl.totalPnL.toFixed(4)} SOL
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {pnl.totalPnLPercentage.toFixed(2)}% | {pnl.roiMultiple.toFixed(2)}x
                    </div>
                  </div>
                  <div className="text-right text-xs text-muted-foreground border-l pl-4">
                    <div>Realized: {pnl.realizedPnL >= 0 ? "+" : ""}{pnl.realizedPnL.toFixed(4)} SOL</div>
                    <div>Unrealized: {pnl.unrealizedPnL >= 0 ? "+" : ""}{pnl.unrealizedPnL.toFixed(4)} SOL</div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">
                  No P&L data yet
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
