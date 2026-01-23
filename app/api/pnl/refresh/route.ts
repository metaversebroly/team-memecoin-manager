import { NextRequest, NextResponse } from "next/server";
import { calculateAllLaunchesPnL } from "@/lib/supabase/pnl-calculator";
import { updateTeamStats } from "@/lib/supabase/stats-updater";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * POST /api/pnl/refresh - Manually trigger P&L calculation
 * 
 * This endpoint does the same thing as the cron job but can be called manually
 * via a button click in the dashboard.
 */
export async function POST(request: NextRequest) {
  try {
    console.log("🔄 Manual P&L refresh triggered...");

    // Calculate P&L for all launches
    const result = await calculateAllLaunchesPnL();

    // Update team stats
    await updateTeamStats();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      pnlCalculation: result,
      message: `P&L calculated: ${result.success} successful, ${result.errors} errors`,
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
