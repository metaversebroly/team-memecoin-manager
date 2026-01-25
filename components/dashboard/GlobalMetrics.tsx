"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { calculateTeamCapital } from "@/lib/calculations/pnl";
import { useStats } from "@/hooks/useStats";
import { 
  DollarSign, 
  TrendingUp, 
  Trophy,
  Target,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { MetricCardSkeleton } from "@/components/ui/loading-skeleton";

export function GlobalMetrics() {
  const teamMembers = useStore((state) => state.teamMembers);
  const solPriceUSD = useStore((state) => state.solPriceUSD);

  // Fetch stats from Supabase
  const { data: statsData, isLoading } = useStats();

  const hasTeam = teamMembers.length > 0;
  const teamCapitalUSD = hasTeam ? calculateTeamCapital(teamMembers, solPriceUSD) : 0;
  const teamCapitalSOL = teamMembers.reduce((sum, m) => sum + m.capital, 0);

  const teamStats = statsData?.teamStats;
  
  // Team Capital & Win Rate (Top Section)
  const winRate = teamStats?.win_rate || 0;
  const winsCount = teamStats?.wins_count || 0;
  const lossesCount = teamStats?.losses_count || 0;
  
  // Capital & Performance Metrics
  const totalDeployed = teamStats?.total_deployed || 0;
  const totalPnLSOL = teamStats?.total_pnl || 0;
  const totalPnLUSD = totalPnLSOL * solPriceUSD;
  const totalPnLPercentage = totalDeployed > 0 
    ? (totalPnLSOL / totalDeployed) * 100 
    : 0;
  const roiMultiple = totalDeployed > 0
    ? (totalPnLSOL + totalDeployed) / totalDeployed
    : 0;
  
  // Best Launch
  const bestLaunchId = teamStats?.best_launch_id;
  const bestLaunch = bestLaunchId 
    ? statsData?.launches?.find((l) => l.id === bestLaunchId)
    : null;
  const bestLaunchName = bestLaunch 
    ? (bestLaunch.tokenTicker || bestLaunch.tokenName || "Unknown")
    : "N/A";
  const bestLaunchPnL = bestLaunch?.totalPnL || 0;
  
  // Activity & Success Metrics
  const activeLaunches = teamStats?.active_launches_count || 0;
  const closedLaunches = teamStats?.closed_launches_count || 0;
  const totalLaunches = teamStats?.total_launches_count || 0;
  
  // Realized vs Unrealized Gains
  const realizedPnL = teamStats?.total_realized_pnl || 0;
  const unrealizedPnL = teamStats?.total_unrealized_pnl || 0;
  const realizedPnLUSD = realizedPnL * solPriceUSD;
  const unrealizedPnLUSD = unrealizedPnL * solPriceUSD;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Team Capital & Win Rate - Top Section */}
      <div className="grid gap-2 sm:gap-3 grid-cols-2 lg:grid-cols-4">
        <Card className="p-3 sm:p-4 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs font-medium text-indigo-200/80">
              {hasTeam ? "Team Capital" : "Capital Deployed"}
            </CardTitle>
            <div className="p-1 rounded-lg bg-indigo-500/20">
              <DollarSign className="h-3 w-3 text-indigo-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-1.5 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : hasTeam ? (
              <>
                <div className="text-lg sm:text-xl font-bold text-white mb-0.5">
                  {teamCapitalSOL.toFixed(2)} SOL
                </div>
                <p className="text-xs text-indigo-200/60">
                  {formatCurrency(teamCapitalUSD)}
                </p>
              </>
            ) : (
              <>
                <div className="text-lg sm:text-xl font-bold text-white mb-0.5">
                  {totalDeployed.toFixed(2)} SOL
                </div>
                <p className="text-xs text-indigo-200/60">
                  {formatCurrency(totalDeployed * solPriceUSD)}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="p-3 sm:p-4 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs font-medium text-indigo-200/80">Win Rate</CardTitle>
            <div className="p-1 rounded-lg bg-purple-500/20">
              <Target className="h-3 w-3 text-purple-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-1.5 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : (
              <>
                <div className="text-lg sm:text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-0.5">
                  {winRate.toFixed(1)}%
                </div>
                <p className="text-xs text-indigo-200/60">
                  {winsCount}W | {lossesCount}L
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="p-3 sm:p-4 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs font-medium text-indigo-200/80">Total P&L</CardTitle>
            <div className="p-1 rounded-lg bg-green-500/20">
              <TrendingUp className="h-3 w-3 text-green-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-1.5 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : (
              <>
                <div
                  className={`text-lg sm:text-xl font-bold mb-0.5 ${
                    totalPnLSOL >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {totalPnLSOL >= 0 ? '+' : ''}{totalPnLSOL.toFixed(2)} SOL
                </div>
                <p className="text-xs text-indigo-200/60">
                  {formatPercentage(totalPnLPercentage)} | {roiMultiple.toFixed(2)}x
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="p-3 sm:p-4 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs font-medium text-indigo-200/80">Best Launch</CardTitle>
            <div className="p-1 rounded-lg bg-yellow-500/20">
              <Trophy className="h-3 w-3 text-yellow-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-1.5 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : bestLaunch ? (
              <>
                <div className="text-sm sm:text-base font-bold truncate text-white mb-0.5">
                  {bestLaunchName}
                </div>
                <p
                  className={`text-xs ${
                    bestLaunchPnL >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {bestLaunchPnL >= 0 ? '+' : ''}{bestLaunchPnL.toFixed(4)} SOL
                </p>
              </>
            ) : (
              <div className="text-xs text-indigo-200/60">N/A</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Second Row: Activity & Success - Compact */}
      <div className="grid gap-2 sm:gap-3 grid-cols-2 lg:grid-cols-3">
        <Card className="p-3 sm:p-4 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs font-medium text-indigo-200/80">Launches</CardTitle>
            <div className="p-1 rounded-lg bg-indigo-500/20">
              <BarChart3 className="h-3 w-3 text-indigo-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-1.5 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : (
              <>
                <div className="text-lg sm:text-xl font-bold text-white mb-0.5">{activeLaunches} Active</div>
                <p className="text-xs text-indigo-200/60">
                  {totalLaunches} Total | {closedLaunches} Closed
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="p-3 sm:p-4 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs font-medium text-indigo-200/80">Realized</CardTitle>
            <div className="p-1 rounded-lg bg-green-500/20">
              <ArrowUpRight className="h-3 w-3 text-green-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-1.5 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : (
              <>
                <div className={`text-lg sm:text-xl font-bold mb-0.5 ${realizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {realizedPnL >= 0 ? '+' : ''}{realizedPnL.toFixed(4)} SOL
                </div>
                <p className="text-xs text-indigo-200/60">
                  {formatCurrency(realizedPnLUSD)}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="p-3 sm:p-4 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden col-span-2 lg:col-span-1">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs font-medium text-indigo-200/80">Unrealized</CardTitle>
            <div className="p-1 rounded-lg bg-blue-500/20">
              <ArrowDownRight className="h-3 w-3 text-blue-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-1.5 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : (
              <>
                <div className={`text-lg sm:text-xl font-bold mb-0.5 ${unrealizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {unrealizedPnL >= 0 ? '+' : ''}{unrealizedPnL.toFixed(4)} SOL
                </div>
                <p className="text-xs text-indigo-200/60">
                  {formatCurrency(unrealizedPnLUSD)}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
