"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { calculateTeamCapital } from "@/lib/calculations/pnl";
import { useStats } from "@/hooks/useStats";
import { DollarSign, TrendingUp, Rocket, Loader2 } from "lucide-react";

export function OverviewCards() {
  const teamMembers = useStore((state) => state.teamMembers);
  const solPriceUSD = useStore((state) => state.solPriceUSD);

  // Fetch stats from Supabase (includes P&L from snapshots)
  const { data: statsData, isLoading } = useStats();

  const hasTeam = teamMembers.length > 0;
  const teamCapitalUSD = hasTeam ? calculateTeamCapital(teamMembers, solPriceUSD) : 0;
  const teamCapitalSOL = teamMembers.reduce((sum, m) => sum + m.capital, 0);

  const teamStats = statsData?.teamStats;
  const activeLaunches = teamStats?.active_launches_count || 0;
  const closedLaunches = teamStats?.closed_launches_count || 0;
  const totalLaunches = teamStats?.total_launches_count || 0;

  // Use stats from Supabase snapshots
  const totalPnLSOL = teamStats?.total_pnl || 0;
  const totalDeployed = teamStats?.total_deployed || 0;
  const totalPnLPercentage = totalDeployed > 0 
    ? (totalPnLSOL / totalDeployed) * 100 
    : 0;
  const currentValueSOL = totalDeployed;
  const roiMultiple = totalDeployed > 0
    ? (totalPnLSOL + totalDeployed) / totalDeployed
    : 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Card 1: Team Capital or Capital Deployed */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {hasTeam ? "Team Capital" : "Capital Deployed"}
          </CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {hasTeam ? (
            <>
              <div className="text-2xl font-bold">
                {teamCapitalSOL.toFixed(2)} SOL
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(teamCapitalUSD)} (Initial pool)
              </p>
            </>
          ) : isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm text-muted-foreground">Loading...</span>
            </div>
          ) : (
            <>
              <div className="text-2xl font-bold">
                {currentValueSOL.toFixed(2)} SOL
              </div>
              <p className="text-xs text-muted-foreground">
                In active launches
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Card 2: Total P&L */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm text-muted-foreground">Loading...</span>
            </div>
          ) : (
            <>
              <div
                className={`text-2xl font-bold ${
                  totalPnLSOL >= 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                {totalPnLSOL >= 0 ? '+' : ''}{totalPnLSOL.toFixed(2)} SOL
              </div>
              <p
                className={`text-xs ${
                  totalPnLSOL >= 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                {formatPercentage(totalPnLPercentage)} | {roiMultiple.toFixed(2)}x ROI
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Card 3: Launches */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Launches</CardTitle>
          <Rocket className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeLaunches} Active</div>
          <p className="text-xs text-muted-foreground">
            {totalLaunches} Total | {closedLaunches} Closed
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
