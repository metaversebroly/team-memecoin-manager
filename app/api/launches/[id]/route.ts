import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import { updateTeamStats } from "@/lib/supabase/stats-updater";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type LaunchRow = Database["public"]["Tables"]["launches"]["Row"];
type LaunchUpdate = Database["public"]["Tables"]["launches"]["Update"];

// Helper: Convert Supabase row to frontend format
function toFrontendLaunch(row: LaunchRow, walletIds: string[] = []): any {
  return {
    id: row.id,
    tokenContract: row.token_contract,
    tokenTicker: row.token_ticker || undefined,
    tokenName: row.token_name || undefined,
    tokenLogo: row.token_logo || undefined,
    walletIds,
    launchedAt: new Date(row.launched_at),
    status: row.status,
  };
}

// GET /api/launches/[id] - Get a specific launch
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

    const { data: launch, error } = await supabaseAdmin
      .from("launches")
      .select("*")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "Launch not found" }, { status: 404 });
      }
      throw error;
    }

    // Get wallet IDs
    const { data: launchWallets } = await supabaseAdmin
      .from("launch_wallets")
      .select("wallet_id")
      .eq("launch_id", launch.id);

    const walletIds = (launchWallets || []).map((lw) => lw.wallet_id);

    return NextResponse.json(toFrontendLaunch(launch, walletIds));
  } catch (error: any) {
    console.error("Error fetching launch:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch launch" },
      { status: 500 }
    );
  }
}

// PUT /api/launches/[id] - Update a launch
export async function PUT(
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

    const body = await request.json();
    const { status, walletIds } = body;

    // Verify launch belongs to team
    const { data: existingLaunch } = await supabaseAdmin
      .from("launches")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!existingLaunch) {
      return NextResponse.json({ error: "Launch not found" }, { status: 404 });
    }

    const updateData: LaunchUpdate = {};
    if (status !== undefined) updateData.status = status;

    // Update launch
    const { data: launch, error: updateError } = await supabaseAdmin
      .from("launches")
      .update(updateData)
      .eq("id", params.id)
      .eq("team_id", teamId)
      .select()
      .single();

    if (updateError) throw updateError;

    // Update wallet relationships if provided
    if (walletIds && Array.isArray(walletIds)) {
      // Verify wallets belong to team
      const { data: wallets } = await supabaseAdmin
        .from("wallets")
        .select("id")
        .in("id", walletIds)
        .eq("team_id", teamId)
        .is("deleted_at", null);

      if (wallets && wallets.length === walletIds.length) {
        // Delete existing relationships
        await supabaseAdmin
          .from("launch_wallets")
          .delete()
          .eq("launch_id", params.id);

        // Insert new relationships
        const launchWalletInserts = walletIds.map((walletId: string) => ({
          launch_id: params.id,
          wallet_id: walletId,
        }));

        await supabaseAdmin
          .from("launch_wallets")
          .insert(launchWalletInserts);
      }
    }

    // Get updated wallet IDs
    const { data: launchWallets } = await supabaseAdmin
      .from("launch_wallets")
      .select("wallet_id")
      .eq("launch_id", launch.id);

    const walletIdsFinal = (launchWallets || []).map((lw) => lw.wallet_id);

    return NextResponse.json(toFrontendLaunch(launch, walletIdsFinal));
  } catch (error: any) {
    console.error("Error updating launch:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update launch" },
      { status: 500 }
    );
  }
}

// DELETE /api/launches/[id] - Delete a launch
export async function DELETE(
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

    // Read keepStats from request body (sent as JSON)
    let keepStats = true; // Default to true for safety
    try {
      const body = await request.json().catch(() => ({}));
      keepStats = body.keepStats !== false; // Default to true if not explicitly false
    } catch (error) {
      // If body parsing fails, try query params as fallback
      const { searchParams } = new URL(request.url);
      keepStats = searchParams.get("keepStats") !== "false";
    }

    // Verify launch belongs to team
    const { data: existingLaunch } = await supabaseAdmin
      .from("launches")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!existingLaunch) {
      return NextResponse.json({ error: "Launch not found" }, { status: 404 });
    }

    // IMPORTANT: Clear best_launch_id reference before deleting launch
    // This prevents foreign key constraint violation
    await supabaseAdmin
      .from("team_stats")
      .update({ best_launch_id: null })
      .eq("team_id", teamId)
      .eq("best_launch_id", params.id);

    if (keepStats) {
      // Soft delete (keep stats)
      const { error: deleteError } = await supabaseAdmin
        .from("launches")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", params.id)
        .eq("team_id", teamId);

      if (deleteError) throw deleteError;
    } else {
      // Hard delete (remove all related data)
      // Delete launch_wallets relationships (CASCADE will handle this, but explicit is better)
      await supabaseAdmin
        .from("launch_wallets")
        .delete()
        .eq("launch_id", params.id);

      // Delete pnl_snapshots
      await supabaseAdmin
        .from("pnl_snapshots")
        .delete()
        .eq("launch_id", params.id);

      // Delete launch
      const { error: deleteError } = await supabaseAdmin
        .from("launches")
        .delete()
        .eq("id", params.id)
        .eq("team_id", teamId);

      if (deleteError) throw deleteError;

      // Recalculate team stats after deleting snapshots
      console.log(`🔄 Recalculating team stats after hard delete of launch ${params.id}`);
      try {
        await updateTeamStats(teamId);
        console.log(`✅ Team stats recalculated successfully`);
      } catch (statsError) {
        console.error(`⚠️ Error recalculating team stats:`, statsError);
        // Don't fail the deletion if stats update fails, but log it
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting launch:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete launch" },
      { status: 500 }
    );
  }
}
