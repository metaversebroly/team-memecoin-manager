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
    <div className="space-y-4 sm:space-y-6">
      {/* Team Capital & Win Rate - Top Section */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
        <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">
              {hasTeam ? "Team Capital" : "Capital Deployed"}
            </CardTitle>
            <div className="p-1.5 sm:p-2 rounded-lg bg-indigo-500/20">
              <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-indigo-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-2 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : hasTeam ? (
              <>
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">
                  {teamCapitalSOL.toFixed(2)} SOL
                </div>
                <p className="text-xs sm:text-sm text-indigo-200/60">
                  {formatCurrency(teamCapitalUSD)} (Initial pool)
                </p>
              </>
            ) : (
              <>
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">
                  {totalDeployed.toFixed(2)} SOL
                </div>
                <p className="text-xs sm:text-sm text-indigo-200/60">
                  {formatCurrency(totalDeployed * solPriceUSD)} (In active launches)
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-0 pt-0 relative z-10">
            <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">Win Rate</CardTitle>
            <div className="p-1.5 sm:p-2 rounded-lg bg-purple-500/20">
              <Target className="h-3 w-3 sm:h-4 sm:w-4 text-purple-400" />
            </div>
          </CardHeader>
          <CardContent className="pt-2 px-0 pb-0 relative z-10">
            {isLoading ? (
              <MetricCardSkeleton />
            ) : (
              <>
                <div className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-1">
                  {winRate.toFixed(1)}%
                </div>
                <p className="text-xs sm:text-sm text-indigo-200/60">
                  {winsCount} Wins | {lossesCount} Losses
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Cards: Capital & Performance */}
      <div>
        <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-white px-1">Capital & Performance</h2>
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-0 pt-0 relative z-10">
              <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">Total Deployed</CardTitle>
              <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/20">
                <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 text-blue-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2 px-0 pb-0 relative z-10">
              {isLoading ? (
                <MetricCardSkeleton />
              ) : (
                <>
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">
                    {totalDeployed.toFixed(2)} SOL
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-200/60">
                    {formatCurrency(totalDeployed * solPriceUSD)}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-0 pt-0 relative z-10">
              <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">Total P&L</CardTitle>
              <div className="p-1.5 sm:p-2 rounded-lg bg-green-500/20">
                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2 px-0 pb-0 relative z-10">
              {isLoading ? (
                <MetricCardSkeleton />
              ) : (
                <>
                  <div
                    className={`text-xl sm:text-2xl lg:text-3xl font-bold mb-1 ${
                      totalPnLSOL >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {totalPnLSOL >= 0 ? '+' : ''}{totalPnLSOL.toFixed(2)} SOL
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-200/60">
                    {formatCurrency(totalPnLUSD)} | {formatPercentage(totalPnLPercentage)} | {roiMultiple.toFixed(2)}x ROI
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-0 pt-0 relative z-10">
              <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">Best Launch</CardTitle>
              <div className="p-1.5 sm:p-2 rounded-lg bg-yellow-500/20">
                <Trophy className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2 px-0 pb-0 relative z-10">
              {isLoading ? (
                <MetricCardSkeleton />
              ) : bestLaunch ? (
                <>
                  <div className="text-base sm:text-lg lg:text-xl font-bold truncate text-white mb-1">
                    {bestLaunchName}
                  </div>
                  <p
                    className={`text-xs sm:text-sm ${
                      bestLaunchPnL >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {bestLaunchPnL >= 0 ? '+' : ''}{bestLaunchPnL.toFixed(4)} SOL
                  </p>
                </>
              ) : (
                <div className="text-xs sm:text-sm text-indigo-200/60">No launches yet</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Activity & Success */}
      <div>
        <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-white px-1">Activity & Success</h2>
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-center space-y-0 pb-2 px-0 pt-0 relative z-10">
              <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">Launches</CardTitle>
            </CardHeader>
            <CardContent className="pt-2 px-0 pb-0 text-center relative z-10">
              {isLoading ? (
                <MetricCardSkeleton />
              ) : (
                <>
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">{activeLaunches} Active</div>
                  <p className="text-xs sm:text-sm text-indigo-200/60">
                    {totalLaunches} Total | {closedLaunches} Closed
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-0 pt-0 relative z-10">
              <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">Realized Gains</CardTitle>
              <div className="p-1.5 sm:p-2 rounded-lg bg-green-500/20">
                <ArrowUpRight className="h-3 w-3 sm:h-4 sm:w-4 text-green-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2 px-0 pb-0 relative z-10">
              {isLoading ? (
                <MetricCardSkeleton />
              ) : (
                <>
                  <div className={`text-xl sm:text-2xl lg:text-3xl font-bold mb-1 ${realizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {realizedPnL >= 0 ? '+' : ''}{realizedPnL.toFixed(4)} SOL
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-200/60">
                    {formatCurrency(realizedPnLUSD)}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="p-4 sm:p-5 border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-0 pt-0 relative z-10">
              <CardTitle className="text-xs sm:text-sm font-medium text-indigo-200/80">Unrealized Gains</CardTitle>
              <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/20">
                <ArrowDownRight className="h-3 w-3 sm:h-4 sm:w-4 text-blue-400" />
              </div>
            </CardHeader>
            <CardContent className="pt-2 px-0 pb-0 relative z-10">
              {isLoading ? (
                <MetricCardSkeleton />
              ) : (
                <>
                  <div className={`text-xl sm:text-2xl lg:text-3xl font-bold mb-1 ${unrealizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {unrealizedPnL >= 0 ? '+' : ''}{unrealizedPnL.toFixed(4)} SOL
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-200/60">
                    {formatCurrency(unrealizedPnLUSD)}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
