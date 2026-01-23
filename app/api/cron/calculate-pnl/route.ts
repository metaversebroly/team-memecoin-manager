import { NextRequest, NextResponse } from "next/server";
import { calculateAllLaunchesPnL } from "@/lib/supabase/pnl-calculator";
import { updateTeamStats } from "@/lib/supabase/stats-updater";

// Force dynamic rendering (required for cron jobs)
export const dynamic = 'force-dynamic';

/**
 * Vercel Cron Job: Calculate P&L for all active launches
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

    console.log("🔄 Starting P&L calculation cron job...");

    // Calculate P&L for all launches
    const result = await calculateAllLaunchesPnL();

    // Update team stats
    await updateTeamStats();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      pnlCalculation: result,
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
