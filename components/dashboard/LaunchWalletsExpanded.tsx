"use client";

import { useQuery } from "@tanstack/react-query";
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
  // Fetch P&L data for wallets in this launch (API already filters deleted wallets)
  const { data: walletsPnL, isLoading, error } = useQuery({
    queryKey: ["launch-wallets-pnl", launchId],
    queryFn: () => fetchWalletsPnL(launchId),
    staleTime: 30000, // 30 seconds
  });

  // Use wallets from API response (already filtered to exclude deleted wallets)
  const launchWallets = walletsPnL || [];

  if (launchWallets.length === 0 && !isLoading) {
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

  return (
    <div className="px-4 py-3 space-y-2">
      <div className="text-xs font-medium text-muted-foreground mb-2">
        Wallets Used ({launchWallets.length}):
      </div>
      <div className="space-y-2">
        {launchWallets.map((walletPnL: WalletPnLData) => {
          const hasPnL = walletPnL.totalSOLSpent > 0 || walletPnL.totalPnL !== 0;

          return (
            <div
              key={walletPnL.walletId}
              className="flex items-center justify-between py-2 px-3 rounded-md bg-muted/50 border"
            >
              <div className="flex items-center gap-2 flex-1">
                <span className="font-medium text-sm">{walletPnL.walletLabel}</span>
                <Badge variant="outline" className="text-xs">
                  {walletPnL.walletType}
                </Badge>
                <span className="text-xs font-mono text-muted-foreground">
                  {truncateAddress(walletPnL.walletAddress, 4)}
                </span>
              </div>
              
              {hasPnL ? (
                <div className="flex items-center gap-4 text-sm">
                  <div className="text-right">
                    <div
                      className={`font-semibold ${
                        walletPnL.totalPnL >= 0 ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {walletPnL.totalPnL >= 0 ? "+" : ""}
                      {walletPnL.totalPnL.toFixed(4)} SOL
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {walletPnL.totalPnLPercentage.toFixed(2)}% | {walletPnL.roiMultiple.toFixed(2)}x
                    </div>
                  </div>
                  <div className="text-right text-xs text-muted-foreground border-l pl-4">
                    <div>Realized: {walletPnL.realizedPnL >= 0 ? "+" : ""}{walletPnL.realizedPnL.toFixed(4)} SOL</div>
                    <div>Unrealized: {walletPnL.unrealizedPnL >= 0 ? "+" : ""}{walletPnL.unrealizedPnL.toFixed(4)} SOL</div>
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
