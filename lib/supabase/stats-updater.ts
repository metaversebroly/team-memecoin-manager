// Update team_stats table with aggregated metrics
import { supabaseAdmin } from "./server";
import { getLaunches, getLaunchPnLSnapshots } from "./queries";
import type { Database } from "./types";

type TeamStatsUpdate = Database["public"]["Tables"]["team_stats"]["Update"];

/**
 * Update team_stats table with aggregated metrics from all launches
 */
export async function updateTeamStats(): Promise<void> {
  try {
    // Get all launches
    const launches = await getLaunches();
    const activeLaunches = launches.filter((l) => l.status === "active");
    const closedLaunches = launches.filter((l) => l.status === "closed");

    // Aggregate P&L from latest snapshots
    let totalDeployed = 0;
    let totalRealizedPnL = 0;
    let totalUnrealizedPnL = 0;
    let totalPnL = 0;
    let winsCount = 0;
    let lossesCount = 0;
    let bestLaunchId: string | null = null;
    let bestLaunchPnL = -Infinity;

    // Process each launch
    for (const launch of launches) {
      try {
        // Get latest P&L snapshots for this launch
        const snapshots = await getLaunchPnLSnapshots(launch.id);

        if (snapshots.length === 0) continue;

        // Aggregate wallet P&Ls for this launch
        const launchTotals = snapshots.reduce(
          (acc, snapshot) => ({
            deployed: acc.deployed + snapshot.total_sol_spent,
            realizedPnL: acc.realizedPnL + snapshot.realized_pnl,
            unrealizedPnL: acc.unrealizedPnL + snapshot.unrealized_pnl,
            totalPnL: acc.totalPnL + snapshot.total_pnl,
          }),
          {
            deployed: 0,
            realizedPnL: 0,
            unrealizedPnL: 0,
            totalPnL: 0,
          }
        );

        // Add to global totals
        totalDeployed += launchTotals.deployed;
        totalRealizedPnL += launchTotals.realizedPnL;
        totalUnrealizedPnL += launchTotals.unrealizedPnL;
        totalPnL += launchTotals.totalPnL;

        // Track wins/losses
        if (launchTotals.totalPnL > 0) {
          winsCount++;
        } else if (launchTotals.totalPnL < 0) {
          lossesCount++;
        }

        // Track best launch
        if (launchTotals.totalPnL > bestLaunchPnL) {
          bestLaunchPnL = launchTotals.totalPnL;
          bestLaunchId = launch.id;
        }
      } catch (error) {
        console.error(`Error processing launch ${launch.id} for stats:`, error);
      }
    }

    // Calculate win rate
    const totalLaunchesWithPnL = winsCount + lossesCount;
    const winRate =
      totalLaunchesWithPnL > 0 ? (winsCount / totalLaunchesWithPnL) * 100 : 0;

    // Update team_stats (singleton row)
    const statsUpdate: TeamStatsUpdate = {
      total_deployed: totalDeployed,
      total_realized_pnl: totalRealizedPnL,
      total_unrealized_pnl: totalUnrealizedPnL,
      total_pnl: totalPnL,
      wins_count: winsCount,
      losses_count: lossesCount,
      active_launches_count: activeLaunches.length,
      total_launches_count: launches.length,
      closed_launches_count: closedLaunches.length,
      win_rate: winRate,
      best_launch_id: bestLaunchId,
      updated_at: new Date().toISOString(),
    };

    // Get existing stats row (should exist from migration)
    const { data: existingStats } = await supabaseAdmin
      .from("team_stats")
      .select("id")
      .limit(1)
      .single();

    if (existingStats) {
      // Update existing row
      const { error } = await supabaseAdmin
        .from("team_stats")
        .update(statsUpdate)
        .eq("id", existingStats.id);

      if (error) throw error;
    } else {
      // Create new row (shouldn't happen if migration ran correctly)
      const { error } = await supabaseAdmin
        .from("team_stats")
        .insert(statsUpdate);

      if (error) throw error;
    }

    console.log("✅ Team stats updated successfully");
  } catch (error) {
    console.error("Error updating team stats:", error);
    throw error;
  }
}
