"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { truncateAddress } from "@/lib/utils";
import { useStats } from "@/hooks/useStats";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

function LaunchRow({ launch, launchPnL }: { launch: any; launchPnL?: any }) {
  const launchedAt = new Date(launch.launchedAt);
  const displayName = launch.tokenTicker || launch.tokenName || "Unknown";
  
  // Use P&L from stats (snapshots) if available
  const totalPnL = launchPnL?.totalPnL || 0;
  const totalPnLPercentage = launchPnL?.totalSOLSpent > 0
    ? (totalPnL / launchPnL.totalSOLSpent) * 100
    : 0;
  const roiMultiple = launchPnL?.totalSOLSpent > 0
    ? (launchPnL.totalSOLReceived + launchPnL.currentValueSOL) / launchPnL.totalSOLSpent
    : 0;
  const currentValueSOL = launchPnL?.currentValueSOL || 0;

  return (
    <TableRow key={launch.id}>
      <TableCell className="font-medium">{displayName}</TableCell>
      <TableCell className="font-mono text-sm">
        {truncateAddress(launch.tokenContract, 4)}
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {format(launchedAt, "MMM d, yyyy HH:mm")}
      </TableCell>
      <TableCell className="text-right">
        <span>{currentValueSOL.toFixed(4)} SOL</span>
      </TableCell>
      <TableCell className="text-right">
        <div
          className={
            totalPnL >= 0 ? "text-green-500" : "text-red-500"
          }
        >
          <div className="font-semibold">
            {totalPnL >= 0 ? '+' : ''}
            {totalPnL.toFixed(4)} SOL
          </div>
          <div className="text-xs">
            {totalPnLPercentage.toFixed(2)}% | {roiMultiple.toFixed(2)}x
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Badge
          variant={launch.status === "active" ? "success" : "secondary"}
        >
          {launch.status}
        </Badge>
      </TableCell>
    </TableRow>
  );
}

export function LaunchesTable() {
  const launches = useStore((state) => state.launches);
  const { data: statsData, isLoading } = useStats();

  // Create a map of launch ID to P&L data
  const launchPnLMap = new Map(
    (statsData?.launches || []).map((l) => [l.id, l])
  );
  
  // Debug: log if we have P&L data
  if (launches.length > 0 && statsData && typeof window !== 'undefined') {
    console.log("📊 Launches with P&L:", {
      launchesCount: launches.length,
      statsLaunchesCount: statsData.launches.length,
      launchIds: launches.map(l => l.id),
      statsLaunchIds: statsData.launches.map(l => l.id),
    });
  }

  if (launches.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {isLoading ? "Loading..." : "No launches yet. Add your first launch to start tracking!"}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Token</TableHead>
          <TableHead>Contract</TableHead>
          <TableHead>Launch Date</TableHead>
          <TableHead className="text-right">Current Value</TableHead>
          <TableHead className="text-right">P&L</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {launches.map((launch) => (
          <LaunchRow 
            key={launch.id} 
            launch={launch} 
            launchPnL={launchPnLMap.get(launch.id)}
          />
        ))}
      </TableBody>
    </Table>
  );
}
