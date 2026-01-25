import { NextRequest, NextResponse } from "next/server";
import { calculateAllLaunchesPnL } from "@/lib/supabase/pnl-calculator";
import { updateTeamStats } from "@/lib/supabase/stats-updater";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * POST /api/pnl/refresh - Manually trigger P&L calculation for current team
 * 
 * This endpoint does the same thing as the cron job but can be called manually
 * via a button click in the dashboard.
 */
export async function POST(request: NextRequest) {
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
        console.log("⚠️ Using fallback team for P&L refresh:", teamId);
      }
    }
    
    if (!teamId) {
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    console.log(`🔄 Manual P&L refresh triggered for team ${teamId}...`);

    // Calculate P&L for all launches in this team
    await calculateAllLaunchesPnL(teamId);

    // Update team stats for this team
    await updateTeamStats(teamId);
    
    // Verify snapshots were created
    const { supabaseAdmin } = await import("@/lib/supabase/server");
    const { data: snapshots } = await supabaseAdmin
      .from("pnl_snapshots")
      .select("id, launch_id, wallet_id, total_pnl, realized_pnl, unrealized_pnl, calculated_at")
      .eq("team_id", teamId)
      .order("calculated_at", { ascending: false })
      .limit(10);
    
    console.log(`📊 Latest snapshots for team ${teamId}:`, snapshots);

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      teamId,
      message: `P&L calculated for team ${teamId}`,
      snapshotsCount: snapshots?.length || 0,
      latestSnapshots: snapshots || [],
    });
  } catch (error: any) {
    console.error("Error in manual P&L refresh:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to refresh P&L",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
