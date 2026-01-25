import { NextRequest, NextResponse } from "next/server";
import { calculateAllLaunchesPnL } from "@/lib/supabase/pnl-calculator";
import { updateTeamStats } from "@/lib/supabase/stats-updater";
import { supabaseAdmin } from "@/lib/supabase/server";

// Force dynamic rendering (required for cron jobs)
export const dynamic = 'force-dynamic';

/**
 * Vercel Cron Job: Calculate P&L for all active launches across all teams
 * 
 * Configure in vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/calculate-pnl",
 *     "schedule": "0,5,10,15,20,25,30,35,40,45,50,55 * * * *"  // Every 5 minutes
 *   }]
 * }
 */
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (optional but recommended)
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("🔄 Starting P&L calculation cron job for all teams...");

    // Get all teams
    const { data: teams, error: teamsError } = await supabaseAdmin
      .from("teams")
      .select("id");

    if (teamsError) {
      console.error("Error fetching teams:", teamsError);
      throw teamsError;
    }

    if (!teams || teams.length === 0) {
      console.log("No teams found");
      return NextResponse.json({
        success: true,
        timestamp: new Date().toISOString(),
        teamsProcessed: 0,
      });
    }

    // Process each team
    const results = await Promise.allSettled(
      teams.map(async (team) => {
        try {
          await calculateAllLaunchesPnL(team.id);
          await updateTeamStats(team.id);
          return { teamId: team.id, success: true };
        } catch (error) {
          console.error(`Error processing team ${team.id}:`, error);
          return { teamId: team.id, success: false, error: String(error) };
        }
      })
    );

    const successful = results.filter((r) => r.status === "fulfilled" && r.value.success).length;
    const failed = results.length - successful;

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      teamsProcessed: teams.length,
      successful,
      failed,
    });
  } catch (error: any) {
    console.error("Error in P&L cron job:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to calculate P&L",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
