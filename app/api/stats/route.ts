import { NextRequest, NextResponse } from "next/server";
import { getTeamStats, getLaunches, getLaunchPnLSnapshots } from "@/lib/supabase/queries";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import type { Database } from "@/lib/supabase/types";

type PnLSnapshot = Database["public"]["Tables"]["pnl_snapshots"]["Row"];

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/stats - Get aggregated team statistics for current team
 */
export async function GET(request: NextRequest) {
  try {
    let teamId = await getCurrentUserTeamId();
    
    // TEMPORARY: In dev mode, use first available team
    if (!teamId && process.env.NODE_ENV === 'development') {
      const { supabaseAdmin } = await import("@/lib/supabase/server");
      const { data: firstTeam } = await supabaseAdmin
        .from("teams")
        .select("id")
        .limit(1)
        .single();
      
      if (firstTeam) {
        teamId = firstTeam.id;
        console.log("⚠️ Using fallback team for stats:", teamId);
      }
    }
    
    if (!teamId) {
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    // Get team stats for this team
    const teamStats = await getTeamStats(teamId);

    // Get launches with their latest P&L for this team
    const launches = await getLaunches(teamId);
    console.log(`📊 Stats API: Found ${launches.length} launches for team ${teamId}`);
    const launchesWithPnL = await Promise.all(
      launches.map(async (launch) => {
        const snapshots = await getLaunchPnLSnapshots(launch.id, teamId);
        console.log(`📊 Stats API: Launch ${launch.id} has ${snapshots.length} snapshots`);

        // Aggregate snapshots for this launch (use latest snapshot per wallet)
        // Group by wallet_id and take the latest snapshot for each wallet
        const latestSnapshotsByWallet = new Map<string, PnLSnapshot>();
        for (const snapshot of snapshots) {
          const existing = latestSnapshotsByWallet.get(snapshot.wallet_id);
          if (!existing || new Date(snapshot.calculated_at) > new Date(existing.calculated_at)) {
            latestSnapshotsByWallet.set(snapshot.wallet_id, snapshot);
          }
        }
        
        console.log(`📊 Stats API: Aggregating ${latestSnapshotsByWallet.size} unique wallet snapshots for launch ${launch.id}`);
        
        const totals = Array.from(latestSnapshotsByWallet.values()).reduce(
          (acc, snapshot) => {
            const realized = Number(snapshot.realized_pnl) || 0;
            const unrealized = Number(snapshot.unrealized_pnl) || 0;
            const total = Number(snapshot.total_pnl) || 0;
            const spent = Number(snapshot.total_sol_spent) || 0;
            const received = Number(snapshot.total_sol_received) || 0;
            const currentValue = Number(snapshot.current_token_value_sol) || 0;
            
            console.log(`📊 Snapshot for wallet ${snapshot.wallet_id}:`, {
              realized,
              unrealized,
              total,
              spent,
              received,
              currentValue
            });
            
            return {
              realizedPnL: acc.realizedPnL + realized,
              unrealizedPnL: acc.unrealizedPnL + unrealized,
              totalPnL: acc.totalPnL + total,
              totalSOLSpent: acc.totalSOLSpent + spent,
              totalSOLReceived: acc.totalSOLReceived + received,
              currentValueSOL: acc.currentValueSOL + currentValue,
            };
          },
          {
            realizedPnL: 0,
            unrealizedPnL: 0,
            totalPnL: 0,
            totalSOLSpent: 0,
            totalSOLReceived: 0,
            currentValueSOL: 0,
          }
        );
        
        console.log(`📊 Stats API: Aggregated totals for launch ${launch.id}:`, totals);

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
