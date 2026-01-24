import { NextRequest, NextResponse } from "next/server";
import { getAllWalletsBreakdown } from "@/lib/supabase/queries";

export const dynamic = 'force-dynamic';

/**
 * GET /api/wallets/breakdown - Get P&L breakdown for all wallets
 */
export async function GET(request: NextRequest) {
  try {
    const breakdown = await getAllWalletsBreakdown();
    return NextResponse.json({ wallets: breakdown });
  } catch (error: any) {
    console.error("Error fetching wallets breakdown:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallets breakdown" },
      { status: 500 }
    );
  }
}
