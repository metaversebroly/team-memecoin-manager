"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { calculateTeamCapital } from "@/lib/calculations/pnl";
import { useGlobalPnL } from "@/hooks/useLaunchPnL";
import { DollarSign, TrendingUp, Rocket, Loader2 } from "lucide-react";

export function OverviewCards() {
  const launches = useStore((state) => state.launches);
  const wallets = useStore((state) => state.wallets);
  const teamMembers = useStore((state) => state.teamMembers);
  const solPriceUSD = useStore((state) => state.solPriceUSD);

  // Fetch real P&L data
  const { data: globalPnLData, isLoading } = useGlobalPnL(launches, wallets);

  const hasTeam = teamMembers.length > 0;
  const teamCapitalUSD = hasTeam ? calculateTeamCapital(teamMembers, solPriceUSD) : 0;
  const teamCapitalSOL = teamMembers.reduce((sum, m) => sum + m.capital, 0);

  const activeLaunches = launches.filter(l => l.status === 'active').length;
  const closedLaunches = launches.filter(l => l.status === 'closed').length;
  const totalLaunches = launches.length;

  // Use real data or show 0 while loading
  const totalPnLSOL = globalPnLData?.totalPnL || 0;
  const totalPnLPercentage = globalPnLData?.totalPnLPercentage || 0;
  const currentValueSOL = globalPnLData?.totalCurrentValueSOL || 0;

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
                {formatPercentage(totalPnLPercentage)} | {globalPnLData?.roiMultiple.toFixed(2)}x ROI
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
