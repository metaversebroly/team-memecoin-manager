import { NextRequest, NextResponse } from "next/server";
import { getLaunchPnLSnapshots, getLaunchWallets } from "@/lib/supabase/queries";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import { supabaseAdmin } from "@/lib/supabase/server";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/launches/[id]/wallets-pnl - Get P&L per wallet for a launch
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const teamId = await getCurrentUserTeamId();
    
    if (!teamId) {
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    // Verify launch belongs to team
    const { data: launch } = await supabaseAdmin
      .from("launches")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!launch) {
      return NextResponse.json(
        { error: "Launch not found or doesn't belong to your team" },
        { status: 404 }
      );
    }

    // Get wallets for this launch
    const wallets = await getLaunchWallets(params.id);

    // Get P&L snapshots for this launch
    const snapshots = await getLaunchPnLSnapshots(params.id);

    // Create a map of wallet_id -> latest snapshot
    const snapshotMap = new Map(
      snapshots.map((snapshot) => [snapshot.wallet_id, snapshot])
    );

    // Combine wallets with their P&L data
    const walletsWithPnL = wallets.map((wallet) => {
      const snapshot = snapshotMap.get(wallet.id);

      return {
        walletId: wallet.id,
        walletAddress: wallet.address,
        walletLabel: wallet.label,
        walletType: wallet.type,
        // P&L data (from snapshot if available)
        totalSOLSpent: parseFloat(snapshot?.total_sol_spent?.toString() || "0"),
        totalSOLReceived: parseFloat(snapshot?.total_sol_received?.toString() || "0"),
        realizedPnL: parseFloat(snapshot?.realized_pnl?.toString() || "0"),
        unrealizedPnL: parseFloat(snapshot?.unrealized_pnl?.toString() || "0"),
        totalPnL: parseFloat(snapshot?.total_pnl?.toString() || "0"),
        totalPnLPercentage: parseFloat(snapshot?.total_pnl_percentage?.toString() || "0"),
        roiMultiple: parseFloat(snapshot?.roi_multiple?.toString() || "0"),
        currentTokenValueSOL: parseFloat(snapshot?.current_token_value_sol?.toString() || "0"),
        buyTransactionCount: snapshot?.buy_transaction_count || 0,
        sellTransactionCount: snapshot?.sell_transaction_count || 0,
        calculatedAt: snapshot?.calculated_at || null,
      };
    });

    return NextResponse.json({ wallets: walletsWithPnL });
  } catch (error: any) {
    console.error("Error fetching wallets P&L:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallets P&L" },
      { status: 500 }
    );
  }
}
