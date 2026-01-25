import { NextRequest, NextResponse } from "next/server";
import { getWalletAggregatedPnL } from "@/lib/supabase/queries";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = 'force-dynamic';

/**
 * GET /api/wallets/[id]/pnl - Get aggregated P&L for a specific wallet
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    let teamId = await getCurrentUserTeamId();
    
    // TEMPORARY: In dev mode, use first available team
    if (!teamId && process.env.NODE_ENV === 'development') {
      const { data: firstTeam } = await supabaseAdmin
        .from("teams")
        .select("id")
        .limit(1)
        .single();
      
      if (firstTeam) {
        teamId = firstTeam.id;
        console.log("⚠️ Using fallback team for wallet P&L:", teamId);
      }
    }
    
    if (!teamId) {
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    // Verify wallet belongs to team
    const { data: wallet } = await supabaseAdmin
      .from("wallets")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!wallet) {
      return NextResponse.json(
        { error: "Wallet not found or doesn't belong to your team" },
        { status: 404 }
      );
    }

    const aggregatedPnL = await getWalletAggregatedPnL(params.id);
    
    // Get launches for this wallet with their P&L
    const { data: launchWallets } = await supabaseAdmin
      .from("launch_wallets")
      .select("launch_id")
      .eq("wallet_id", params.id);
    
    const launchIds = launchWallets?.map(lw => lw.launch_id) || [];
    
    const launches: any[] = [];
    if (launchIds.length > 0) {
      // Get launches details
      const { data: launchesData } = await supabaseAdmin
        .from("launches")
        .select("id, token_contract, token_ticker, token_name, launched_at, status")
        .in("id", launchIds)
        .eq("team_id", teamId)
        .is("deleted_at", null);
      
      // Get P&L snapshots for this wallet grouped by launch
      const { data: snapshots } = await supabaseAdmin
        .from("pnl_snapshots")
        .select("launch_id, realized_pnl, unrealized_pnl, total_pnl, calculated_at")
        .in("launch_id", launchIds)
        .eq("wallet_id", params.id)
        .eq("team_id", teamId);
      
      // Group snapshots by launch_id and get latest
      const pnlByLaunch = new Map<string, any>();
      snapshots?.forEach(s => {
        const existing = pnlByLaunch.get(s.launch_id);
        const currentTime = s.calculated_at ? new Date(s.calculated_at).getTime() : 0;
        const existingTime = existing?.calculated_at ? new Date(existing.calculated_at).getTime() : 0;
        if (!existing || currentTime > existingTime) {
          pnlByLaunch.set(s.launch_id, s);
        }
      });
      
      // Combine launches with their P&L
      launchesData?.forEach(launch => {
        const snapshot = pnlByLaunch.get(launch.id);
        launches.push({
          launchId: launch.id,
          tokenTicker: launch.token_ticker,
          tokenName: launch.token_name,
          realizedPnL: snapshot ? Number(snapshot.realized_pnl || 0) : 0,
          unrealizedPnL: snapshot ? Number(snapshot.unrealized_pnl || 0) : 0,
          totalPnL: snapshot ? Number(snapshot.total_pnl || 0) : 0,
          launchedAt: launch.launched_at,
          status: launch.status,
        });
      });
    }
    
    return NextResponse.json({
      ...aggregatedPnL,
      launchesCount: launches.length,
      launches,
    });
  } catch (error: any) {
    console.error("Error fetching wallet P&L:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallet P&L" },
      { status: 500 }
    );
  }
}
