"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStats } from "@/hooks/useStats";
import { Trophy, TrendingDown, Loader2, ChevronDown, ChevronUp } from "lucide-react";

export function PerformanceAnalytics() {
  const [isExpanded, setIsExpanded] = useState(false);
  const { data: statsData, isLoading } = useStats();

  const teamStats = statsData?.teamStats;
  const winsCount = teamStats?.wins_count || 0;
  const lossesCount = teamStats?.losses_count || 0;
  const launches = statsData?.launches || [];

  // Calculate average profit/loss
  const averageProfit = winsCount > 0 && launches.length > 0
    ? launches
        .filter((l) => l.totalPnL > 0)
        .reduce((sum, l) => sum + l.totalPnL, 0) / winsCount
    : 0;
  
  const averageLoss = lossesCount > 0 && launches.length > 0
    ? launches
        .filter((l) => l.totalPnL < 0)
        .reduce((sum, l) => sum + Math.abs(l.totalPnL), 0) / lossesCount
    : 0;

  const totalLaunchesWithPnL = winsCount + lossesCount;
  const winPercentage = totalLaunchesWithPnL > 0 
    ? (winsCount / totalLaunchesWithPnL) * 100 
    : 0;

  if (isLoading) {
    return (
      <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
        <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
          <CardTitle className="text-xl sm:text-2xl font-bold text-white">Performance Analytics</CardTitle>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 py-8">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
      <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg sm:text-xl font-bold text-white">Performance Analytics</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-indigo-300 hover:text-white hover:bg-indigo-500/20"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-1" />
                <span className="text-xs sm:text-sm">Collapse</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-1" />
                <span className="text-xs sm:text-sm">Expand</span>
              </>
            )}
          </Button>
        </div>
        
        {/* Collapsed Summary */}
        {!isExpanded && (
          <div className="mt-3 flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-green-400" />
              <span className="text-white font-semibold">{winsCount}</span>
              <span className="text-indigo-200/70">Wins</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-400" />
              <span className="text-white font-semibold">{lossesCount}</span>
              <span className="text-indigo-200/70">Losses</span>
            </div>
            {totalLaunchesWithPnL > 0 && (
              <div className="text-indigo-200/70">
                Win Rate: <span className="text-white font-semibold">{winPercentage.toFixed(1)}%</span>
              </div>
            )}
          </div>
        )}
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid gap-6 sm:gap-8 grid-cols-1 md:grid-cols-2">
          {/* Wins Section */}
          <div className="space-y-3 sm:space-y-4 p-4 sm:p-5 rounded-lg border border-green-500/20 bg-green-500/5">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-green-500/20">
                <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white">Wins</h3>
            </div>
            <div className="space-y-2">
              <div className="text-2xl sm:text-3xl font-bold text-green-400">
                {winsCount} {winsCount === 1 ? 'launch' : 'launches'}
              </div>
              {winsCount > 0 && (
                <>
                  <div className="text-xs sm:text-sm text-indigo-200/70">
                    Average profit: <span className="font-semibold text-green-400">+{averageProfit.toFixed(4)} SOL</span>
                  </div>
                  <div className="text-xs sm:text-sm text-indigo-200/70">
                    Win rate: <span className="font-semibold text-white">{winPercentage.toFixed(1)}%</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Losses Section */}
          <div className="space-y-3 sm:space-y-4 p-4 sm:p-5 rounded-lg border border-red-500/20 bg-red-500/5">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-red-500/20">
                <TrendingDown className="h-4 w-4 sm:h-5 sm:w-5 text-red-400" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white">Losses</h3>
            </div>
            <div className="space-y-2">
              <div className="text-2xl sm:text-3xl font-bold text-red-400">
                {lossesCount} {lossesCount === 1 ? 'launch' : 'launches'}
              </div>
              {lossesCount > 0 && (
                <>
                  <div className="text-xs sm:text-sm text-indigo-200/70">
                    Average loss: <span className="font-semibold text-red-400">-{averageLoss.toFixed(4)} SOL</span>
                  </div>
                  <div className="text-xs sm:text-sm text-indigo-200/70">
                    Loss rate: <span className="font-semibold text-white">{(100 - winPercentage).toFixed(1)}%</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Simple Bar Chart Visualization */}
        {totalLaunchesWithPnL > 0 && (
          <div className="mt-6 sm:mt-8 space-y-2 sm:space-y-3">
            <div className="text-xs sm:text-sm font-medium text-indigo-200/80">Win/Loss Distribution</div>
            <div className="flex h-8 sm:h-10 gap-2 rounded-lg overflow-hidden bg-[#0a0a0f] p-1">
              {winsCount > 0 && (
                <div
                  className="bg-gradient-to-r from-green-500 to-emerald-500 rounded flex items-center justify-center text-white text-xs font-semibold shadow-lg shadow-green-500/30 transition-all"
                  style={{ width: `${winPercentage}%` }}
                  title={`${winsCount} wins`}
                >
                  {winPercentage >= 10 && `${winsCount}`}
                </div>
              )}
              {lossesCount > 0 && (
                <div
                  className="bg-gradient-to-r from-red-500 to-rose-500 rounded flex items-center justify-center text-white text-xs font-semibold shadow-lg shadow-red-500/30 transition-all"
                  style={{ width: `${100 - winPercentage}%` }}
                  title={`${lossesCount} losses`}
                >
                  {100 - winPercentage >= 10 && `${lossesCount}`}
                </div>
              )}
            </div>
            <div className="flex justify-between text-xs sm:text-sm text-indigo-200/60">
              <span>Wins: {winsCount}</span>
              <span>Losses: {lossesCount}</span>
            </div>
          </div>
        )}

        {totalLaunchesWithPnL === 0 && (
          <div className="text-center py-8 sm:py-12 text-indigo-200/70 text-sm sm:text-base">
            No performance data yet. Add launches and calculate P&L to see analytics.
          </div>
        )}
        </CardContent>
      )}
    </Card>
  );
}
