// Update team_stats table with aggregated metrics
import { supabaseAdmin } from "./server";
import { getLaunches, getLaunchPnLSnapshots } from "./queries";
import type { Database } from "./types";

type TeamStatsUpdate = Database["public"]["Tables"]["team_stats"]["Update"];

/**
 * Update team_stats table with aggregated metrics from all launches for a team
 */
export async function updateTeamStats(teamId: string): Promise<void> {
  try {
    // Get all launches for this team
    const launches = await getLaunches(teamId);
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
        // Get latest P&L snapshots for this launch (filter by team_id)
        const snapshots = await getLaunchPnLSnapshots(launch.id, teamId);
        
        console.log(`📊 Launch ${launch.id}: Found ${snapshots.length} snapshots`);

        if (snapshots.length === 0) {
          console.log(`⚠️ No snapshots found for launch ${launch.id}`);
          continue;
        }

        // Aggregate wallet P&Ls for this launch
        const launchTotals = snapshots.reduce(
          (acc, snapshot) => ({
            deployed: acc.deployed + Number(snapshot.total_sol_spent),
            realizedPnL: acc.realizedPnL + Number(snapshot.realized_pnl),
            unrealizedPnL: acc.unrealizedPnL + Number(snapshot.unrealized_pnl),
            totalPnL: acc.totalPnL + Number(snapshot.total_pnl),
          }),
          {
            deployed: 0,
            realizedPnL: 0,
            unrealizedPnL: 0,
            totalPnL: 0,
          }
        );

        totalDeployed += launchTotals.deployed;
        totalRealizedPnL += launchTotals.realizedPnL;
        totalUnrealizedPnL += launchTotals.unrealizedPnL;
        totalPnL += launchTotals.totalPnL;
        
        console.log(`📊 Launch ${launch.id} totals:`, {
          deployed: launchTotals.deployed,
          realizedPnL: launchTotals.realizedPnL,
          unrealizedPnL: launchTotals.unrealizedPnL,
          totalPnL: launchTotals.totalPnL,
        });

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
        console.error(`Error processing launch ${launch.id}:`, error);
        // Continue with other launches
      }
    }

    // Calculate win rate
    const totalLaunchesWithPnL = winsCount + lossesCount;
    const winRate = totalLaunchesWithPnL > 0 ? (winsCount / totalLaunchesWithPnL) * 100 : 0;

    // Update or insert team stats
    const statsUpdate: TeamStatsUpdate = {
      team_id: teamId,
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
    
    console.log(`📊 Updating team stats for team ${teamId}:`, {
      launches: launches.length,
      active: activeLaunches.length,
      closed: closedLaunches.length,
      totalPnL,
      totalDeployed,
      wins: winsCount,
      losses: lossesCount,
    });

    // Check if stats row exists for this team
    const { data: existingStats } = await supabaseAdmin
      .from("team_stats")
      .select("id")
      .eq("team_id", teamId)
      .single();

    if (existingStats) {
      // Update existing stats
      const { error } = await supabaseAdmin
        .from("team_stats")
        .update(statsUpdate)
        .eq("team_id", teamId);

      if (error) throw error;
    } else {
      // Insert new stats row
      const { error } = await supabaseAdmin
        .from("team_stats")
        .insert(statsUpdate);

      if (error) throw error;
    }

    console.log(`✅ Updated team stats for team ${teamId}`);
  } catch (error) {
    console.error(`❌ Error updating team stats:`, error);
    throw error;
  }
}
