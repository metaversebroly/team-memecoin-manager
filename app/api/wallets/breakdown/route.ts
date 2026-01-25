import { NextRequest, NextResponse } from "next/server";
import { getAllWalletsBreakdown } from "@/lib/supabase/queries";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = 'force-dynamic';

/**
 * GET /api/wallets/breakdown - Get P&L breakdown for all wallets in current team
 */
export async function GET(request: NextRequest) {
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
        console.log("⚠️ Using fallback team for wallets breakdown:", teamId);
      }
    }
    
    if (!teamId) {
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    const breakdown = await getAllWalletsBreakdown(teamId);
    
    // Get launches count and P&L per launch for each wallet
    const walletsWithDetails = await Promise.all(
      breakdown.map(async ({ wallet, aggregatedPnL }) => {
        // Count launches for this wallet
        const { data: launchWallets } = await supabaseAdmin
          .from("launch_wallets")
          .select("launch_id")
          .eq("wallet_id", wallet.id);
        
        const launchIds = launchWallets?.map(lw => lw.launch_id) || [];
        const launchesCount = launchIds.length;
        
        // Get P&L per launch for this wallet
        let bestLaunchPnL = 0;
        let worstLaunchPnL = 0;
        
        if (launchIds.length > 0) {
          const { data: snapshots } = await supabaseAdmin
            .from("pnl_snapshots")
            .select("launch_id, total_pnl, calculated_at")
            .in("launch_id", launchIds)
            .eq("wallet_id", wallet.id)
            .eq("team_id", teamId)
            .order("calculated_at", { ascending: false });
          
          if (snapshots && snapshots.length > 0) {
            // Group by launch_id and keep only the LATEST snapshot per launch
            const latestByLaunch = new Map<string, number>();
            for (const snapshot of snapshots) {
              const existing = latestByLaunch.get(snapshot.launch_id);
              if (existing === undefined) {
                // First snapshot for this launch, use it
                latestByLaunch.set(snapshot.launch_id, Number(snapshot.total_pnl || 0));
              }
              // Since snapshots are ordered by calculated_at DESC, we only need the first one per launch
            }
            
            const pnlValues = Array.from(latestByLaunch.values());
            if (pnlValues.length > 0) {
              bestLaunchPnL = Math.max(...pnlValues);
              worstLaunchPnL = Math.min(...pnlValues);
            }
          }
        }
        
        return {
          walletId: wallet.id,
          walletAddress: wallet.address || "",
          walletLabel: wallet.label || "",
          walletType: wallet.type || "bundle",
          totalSOLSpent: aggregatedPnL.totalSOLSpent,
          totalSOLReceived: aggregatedPnL.totalSOLReceived,
          totalRealizedPnL: aggregatedPnL.totalRealizedPnL,
          totalUnrealizedPnL: aggregatedPnL.totalUnrealizedPnL,
          totalPnL: aggregatedPnL.totalPnL,
          launchesCount,
          bestLaunchPnL,
          worstLaunchPnL,
        };
      })
    );
    
    return NextResponse.json({ wallets: walletsWithDetails });
  } catch (error: any) {
    console.error("Error fetching wallets breakdown:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallets breakdown" },
      { status: 500 }
    );
  }
}
