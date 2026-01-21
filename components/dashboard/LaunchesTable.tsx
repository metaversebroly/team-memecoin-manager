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
import { formatCurrency, formatPercentage, truncateAddress } from "@/lib/utils";
import { calculateLaunchPnL } from "@/lib/calculations/pnl";
import { format } from "date-fns";

export function LaunchesTable() {
  const launches = useStore((state) => state.launches);

  // Mock wallet balances for now
  const mockBalances = new Map<string, number>();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Token</TableHead>
          <TableHead>Contract</TableHead>
          <TableHead>Launch Date</TableHead>
          <TableHead className="text-right">Capital</TableHead>
          <TableHead className="text-right">Current Value</TableHead>
          <TableHead className="text-right">P&L</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {launches.map((launch) => {
          const pnl = calculateLaunchPnL(launch, mockBalances);
          const launchDate = new Date(launch.launchDate);

          return (
            <TableRow key={launch.id}>
              <TableCell className="font-medium">{launch.tokenName}</TableCell>
              <TableCell className="font-mono text-sm">
                {truncateAddress(launch.tokenContract, 4)}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {format(launchDate, "MMM d, yyyy")}
              </TableCell>
              <TableCell className="text-right">
                {formatCurrency(launch.initialCapital)}
              </TableCell>
              <TableCell className="text-right">
                {formatCurrency(pnl.currentValue)}
              </TableCell>
              <TableCell className="text-right">
                <div
                  className={
                    pnl.pnl >= 0 ? "text-green-500" : "text-red-500"
                  }
                >
                  <div className="font-semibold">
                    {formatCurrency(pnl.pnl)}
                  </div>
                  <div className="text-xs">
                    {formatPercentage(pnl.pnlPercentage)}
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
        })}
      </TableBody>
    </Table>
  );
}
