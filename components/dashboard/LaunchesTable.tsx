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
import { useLaunchPnL } from "@/hooks/useLaunchPnL";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

function LaunchRow({ launch }: { launch: any }) {
  const wallets = useStore((state) => state.wallets);
  const { data: pnlData, isLoading } = useLaunchPnL(launch, wallets);
  
  const launchedAt = new Date(launch.launchedAt);
  const displayName = launch.tokenTicker || launch.tokenName || "Unknown";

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
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin inline" />
        ) : (
          <span>{pnlData?.totalCurrentValueSOL.toFixed(4) || '0.00'} SOL</span>
        )}
      </TableCell>
      <TableCell className="text-right">
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin inline" />
        ) : (
          <div
            className={
              (pnlData?.totalPnL || 0) >= 0 ? "text-green-500" : "text-red-500"
            }
          >
            <div className="font-semibold">
              {(pnlData?.totalPnL || 0) >= 0 ? '+' : ''}
              {pnlData?.totalPnL.toFixed(4) || '0.00'} SOL
            </div>
            <div className="text-xs">
              {(pnlData?.totalPnLPercentage || 0).toFixed(2)}% | {pnlData?.roiMultiple.toFixed(2)}x
            </div>
          </div>
        )}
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

  if (launches.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No launches yet. Add your first launch to start tracking!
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
          <LaunchRow key={launch.id} launch={launch} />
        ))}
      </TableBody>
    </Table>
  );
}
