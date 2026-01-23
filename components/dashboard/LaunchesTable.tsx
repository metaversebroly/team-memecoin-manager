"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { truncateAddress } from "@/lib/utils";
import { useStats } from "@/hooks/useStats";
import { format } from "date-fns";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import { LaunchWalletsExpanded } from "./LaunchWalletsExpanded";
import { DeleteLaunchModal } from "./DeleteLaunchModal";
import { TableRowSkeleton } from "@/components/ui/loading-skeleton";

function LaunchRow({ launch, launchPnL }: { launch: any; launchPnL?: any }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const launchedAt = new Date(launch.launchedAt);
  const displayName = launch.tokenTicker || launch.tokenName || "Unknown";
  
  // Use P&L from stats (snapshots) if available
  const realizedPnL = launchPnL?.realizedPnL || 0;
  const unrealizedPnL = launchPnL?.unrealizedPnL || 0;
  const totalPnL = launchPnL?.totalPnL || 0;
  const totalPnLPercentage = launchPnL?.totalSOLSpent > 0
    ? (totalPnL / launchPnL.totalSOLSpent) * 100
    : 0;
  const roiMultiple = launchPnL?.totalSOLSpent > 0
    ? (launchPnL.totalSOLReceived + launchPnL.currentValueSOL) / launchPnL.totalSOLSpent
    : 0;

  const walletCount = launch.walletIds?.length || 0;

  return (
    <>
      <TableRow key={launch.id} className="border-indigo-500/10 hover:bg-[#151520]/50 transition-colors">
        <TableCell className="font-medium text-white py-3 sm:py-4">
          <div className="font-semibold text-sm sm:text-base">{displayName}</div>
        </TableCell>
        <TableCell className="font-mono text-xs sm:text-sm text-indigo-200/70 py-3 sm:py-4">
          <div className="hidden sm:block">{truncateAddress(launch.tokenContract, 4)}</div>
          <div className="sm:hidden">{truncateAddress(launch.tokenContract, 2)}</div>
        </TableCell>
        <TableCell className="text-xs sm:text-sm text-indigo-200/60 py-3 sm:py-4">
          <div className="hidden sm:block">{format(launchedAt, "MMM d, yyyy HH:mm")}</div>
          <div className="sm:hidden">{format(launchedAt, "MMM d")}</div>
        </TableCell>
        <TableCell className="text-right py-3 sm:py-4">
          <div className={`font-semibold text-xs sm:text-sm ${realizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {realizedPnL >= 0 ? '+' : ''}{realizedPnL.toFixed(4)} SOL
          </div>
        </TableCell>
        <TableCell className="text-right py-3 sm:py-4">
          <div className={`font-semibold text-xs sm:text-sm ${unrealizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {unrealizedPnL >= 0 ? '+' : ''}{unrealizedPnL.toFixed(4)} SOL
          </div>
        </TableCell>
        <TableCell className="text-right py-3 sm:py-4">
          <div className={`font-bold text-sm sm:text-base ${totalPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {totalPnL >= 0 ? '+' : ''}{totalPnL.toFixed(4)} SOL
          </div>
          <div className="text-xs text-indigo-200/60 mt-0.5">
            {totalPnLPercentage.toFixed(2)}% | {roiMultiple.toFixed(2)}x
          </div>
        </TableCell>
        <TableCell className="py-3 sm:py-4">
          <button 
            onClick={() => setIsExpanded(!isExpanded)} 
            className="flex items-center gap-1.5 text-xs sm:text-sm text-indigo-300 hover:text-white transition-colors group"
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4 group-hover:scale-110 transition-transform" />
            ) : (
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 group-hover:scale-110 transition-transform" />
            )}
            <Badge variant="outline" className="text-xs border-indigo-500/30 text-indigo-300 bg-indigo-500/10">
              {walletCount} {walletCount === 1 ? 'wallet' : 'wallets'}
            </Badge>
          </button>
        </TableCell>
        <TableCell className="py-3 sm:py-4">
          <div className="flex items-center gap-2 justify-end">
            <Badge 
              variant={launch.status === "active" ? "default" : "secondary"}
              className={`text-xs ${
                launch.status === "active" 
                  ? "bg-green-500/20 text-green-400 border-green-500/30" 
                  : "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
              }`}
            >
              {launch.status}
            </Badge>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowDeleteModal(true)} 
              title="Delete launch"
              className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-300 hover:text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow className="border-indigo-500/10">
          <TableCell colSpan={8} className="p-0 bg-[#0a0a0f]">
            <LaunchWalletsExpanded launchId={launch.id} walletIds={launch.walletIds || []} />
          </TableCell>
        </TableRow>
      )}
      <DeleteLaunchModal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} launchId={launch.id} launchName={displayName} />
    </>
  );
}

export function LaunchesTable() {
  const launches = useStore((state) => state.launches);
  const { data: statsData, isLoading } = useStats();

  // Create a map of launch ID to P&L data
  const launchPnLMap = new Map(
    (statsData?.launches || []).map((l) => [l.id, l])
  );

  if (launches.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12 text-indigo-200/70">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-4 w-32 bg-indigo-500/20 animate-pulse rounded mx-auto" />
            <div className="h-3 w-48 bg-indigo-500/20 animate-pulse rounded mx-auto" />
          </div>
        ) : (
          "No launches yet. Add your first launch to start tracking!"
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-2 sm:mx-0">
      <div className="inline-block min-w-full align-middle px-2 sm:px-0">
        <Table>
          <TableHeader>
            <TableRow className="border-indigo-500/20 hover:bg-transparent">
              <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Token</TableHead>
              <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4 hidden sm:table-cell">Contract</TableHead>
              <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Date</TableHead>
              <TableHead className="text-right text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Realized</TableHead>
              <TableHead className="text-right text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Unrealized</TableHead>
              <TableHead className="text-right text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Total P&L</TableHead>
              <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Wallets</TableHead>
              <TableHead className="text-right text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && launches.length === 0 ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={`skeleton-${i}`} className="border-indigo-500/10">
                  <TableRowSkeleton />
                </TableRow>
              ))
            ) : (
              launches.map((launch) => (
                <LaunchRow 
                  key={launch.id} 
                  launch={launch} 
                  launchPnL={launchPnLMap.get(launch.id)}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
