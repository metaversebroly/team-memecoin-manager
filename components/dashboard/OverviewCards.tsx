"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { calculateGlobalPnL } from "@/lib/calculations/pnl";
import { DollarSign, TrendingUp, Rocket } from "lucide-react";

export function OverviewCards() {
  const launches = useStore((state) => state.launches);

  // For now, use mock wallet balances
  // This will be replaced with real API data
  const mockBalances = new Map<string, number>();

  const globalPnL = calculateGlobalPnL(launches, mockBalances);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Total Capital */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Capital</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(globalPnL.totalCapital)}
          </div>
          <p className="text-xs text-muted-foreground">
            Across all active launches
          </p>
        </CardContent>
      </Card>

      {/* Total P&L */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${
              globalPnL.totalPnL >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {formatCurrency(globalPnL.totalPnL)}
          </div>
          <p
            className={`text-xs ${
              globalPnL.totalPnL >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {formatPercentage(globalPnL.totalPnLPercentage)}
          </p>
        </CardContent>
      </Card>

      {/* Number of Launches */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Launches</CardTitle>
          <Rocket className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{globalPnL.numberOfLaunches}</div>
          <p className="text-xs text-muted-foreground">
            Total: {launches.length}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
