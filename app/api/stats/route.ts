import { NextRequest, NextResponse } from "next/server";
import { getTeamStats, getLaunches, getLaunchPnLSnapshots } from "@/lib/supabase/queries";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/stats - Get aggregated team statistics
 */
export async function GET(request: NextRequest) {
  try {
    // Get team stats
    const teamStats = await getTeamStats();

    // Get launches with their latest P&L
    const launches = await getLaunches();
    const launchesWithPnL = await Promise.all(
      launches.map(async (launch) => {
        const snapshots = await getLaunchPnLSnapshots(launch.id);

        // Aggregate snapshots for this launch
        const totals = snapshots.reduce(
          (acc, snapshot) => ({
            realizedPnL: acc.realizedPnL + snapshot.realized_pnl,
            unrealizedPnL: acc.unrealizedPnL + snapshot.unrealized_pnl,
            totalPnL: acc.totalPnL + snapshot.total_pnl,
            totalSOLSpent: acc.totalSOLSpent + snapshot.total_sol_spent,
            totalSOLReceived: acc.totalSOLReceived + snapshot.total_sol_received,
            currentValueSOL: acc.currentValueSOL + snapshot.current_token_value_sol,
          }),
          {
            realizedPnL: 0,
            unrealizedPnL: 0,
            totalPnL: 0,
            totalSOLSpent: 0,
            totalSOLReceived: 0,
            currentValueSOL: 0,
          }
        );

        return {
          id: launch.id,
          tokenContract: launch.token_contract,
          tokenTicker: launch.token_ticker,
          tokenName: launch.token_name,
          status: launch.status,
          launchedAt: launch.launched_at,
          ...totals,
        };
      })
    );

    return NextResponse.json({
      teamStats: teamStats || {
        total_deployed: 0,
        total_realized_pnl: 0,
        total_unrealized_pnl: 0,
        total_pnl: 0,
        wins_count: 0,
        losses_count: 0,
        active_launches_count: 0,
        total_launches_count: 0,
        closed_launches_count: 0,
        win_rate: 0,
        best_launch_id: null,
      },
      launches: launchesWithPnL,
    });
  } catch (error: any) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
