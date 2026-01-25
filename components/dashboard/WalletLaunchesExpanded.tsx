"use client";

import { useWalletPnL } from "@/hooks/useWalletPnL";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

interface WalletLaunchesExpandedProps {
  walletId: string;
}

export function WalletLaunchesExpanded({ walletId }: WalletLaunchesExpandedProps) {
  const { data: walletPnL, isLoading, error } = useWalletPnL(walletId);

  if (isLoading) {
    return (
      <div className="px-4 py-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading launches...
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-2 text-sm text-destructive">
        Error loading launches. Please try again.
      </div>
    );
  }

  if (!walletPnL || !walletPnL.launches || walletPnL.launches.length === 0) {
    return (
      <div className="px-4 py-2 text-sm text-muted-foreground">
        No launches found for this wallet.
      </div>
    );
  }

  return (
    <div className="px-4 py-3 space-y-2">
      <div className="text-xs font-medium text-muted-foreground mb-2">
        Launches ({walletPnL.launches.length}):
      </div>
      <div className="space-y-2">
        {walletPnL.launches.map((launch) => {
          const launchedAt = new Date(launch.launchedAt);
          const displayName = launch.tokenTicker || launch.tokenName || "Unknown";
          const totalPnLPercentage = launch.realizedPnL + launch.unrealizedPnL !== 0
            ? ((launch.totalPnL / (Math.abs(launch.realizedPnL) + Math.abs(launch.unrealizedPnL))) * 100)
            : 0;

          return (
            <div
              key={launch.launchId}
              className="flex items-center justify-between py-2 px-3 rounded-md bg-muted/50 border border-indigo-500/20"
            >
              <div className="flex items-center gap-3 flex-1">
                <div>
                  <div className="font-medium text-sm text-white">{displayName}</div>
                  <div className="text-xs text-muted-foreground">
                    {format(launchedAt, "MMM d, yyyy HH:mm")}
                  </div>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-xs ${
                    launch.status === "active"
                      ? "bg-green-500/20 text-green-400 border-green-500/30"
                      : "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
                  }`}
                >
                  {launch.status}
                </Badge>
              </div>
              
              <div className="flex items-center gap-4 text-sm">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Realized</div>
                  <div
                    className={`font-semibold text-xs ${
                      launch.realizedPnL >= 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    {launch.realizedPnL >= 0 ? "+" : ""}
                    {launch.realizedPnL.toFixed(4)} SOL
                  </div>
                </div>
                <div className="text-right border-l pl-4">
                  <div className="text-xs text-muted-foreground">Unrealized</div>
                  <div
                    className={`font-semibold text-xs ${
                      launch.unrealizedPnL >= 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    {launch.unrealizedPnL >= 0 ? "+" : ""}
                    {launch.unrealizedPnL.toFixed(4)} SOL
                  </div>
                </div>
                <div className="text-right border-l pl-4">
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div
                    className={`font-bold text-sm ${
                      launch.totalPnL >= 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    {launch.totalPnL >= 0 ? "+" : ""}
                    {launch.totalPnL.toFixed(4)} SOL
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
