import { NextRequest, NextResponse } from "next/server";
import { getWalletAggregatedPnL } from "@/lib/supabase/queries";

export const dynamic = 'force-dynamic';

/**
 * GET /api/wallets/[id]/pnl - Get aggregated P&L for a specific wallet
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const aggregatedPnL = await getWalletAggregatedPnL(id);
    return NextResponse.json(aggregatedPnL);
  } catch (error: any) {
    console.error("Error fetching wallet P&L:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallet P&L" },
      { status: 500 }
    );
  }
}
