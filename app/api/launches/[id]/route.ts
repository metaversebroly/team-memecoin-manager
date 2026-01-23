import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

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

// GET /api/launches/[id] - Get a single launch
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Get launch
    const { data: launch, error: launchError } = await supabaseAdmin
      .from("launches")
      .select("*")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (launchError) {
      if (launchError.code === "PGRST116") {
        return NextResponse.json({ error: "Launch not found" }, { status: 404 });
      }
      throw launchError;
    }

    // Get wallet IDs
    const { data: launchWallets } = await supabaseAdmin
      .from("launch_wallets")
      .select("wallet_id")
      .eq("launch_id", id);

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
    const { id } = params;
    const body = await request.json();
    const {
      tokenContract,
      tokenTicker,
      tokenName,
      tokenLogo,
      walletIds,
      status,
    } = body;

    // Check if launch exists
    const { data: existingLaunch, error: checkError } = await supabaseAdmin
      .from("launches")
      .select("id")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (checkError || !existingLaunch) {
      return NextResponse.json({ error: "Launch not found" }, { status: 404 });
    }

    // Build update object
    const updateData: LaunchUpdate = {};
    if (tokenContract !== undefined) updateData.token_contract = tokenContract;
    if (tokenTicker !== undefined) updateData.token_ticker = tokenTicker || null;
    if (tokenName !== undefined) updateData.token_name = tokenName || null;
    if (tokenLogo !== undefined) updateData.token_logo = tokenLogo || null;
    if (status !== undefined) updateData.status = status;

    // Update launch if there are changes
    if (Object.keys(updateData).length > 0) {
      const { data: updatedLaunch, error: updateError } = await supabaseAdmin
        .from("launches")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (updateError) throw updateError;
    } else {
      // Fetch existing launch if no updates
      const { data: launch } = await supabaseAdmin
        .from("launches")
        .select("*")
        .eq("id", id)
        .single();
      if (!launch) throw new Error("Launch not found");
    }

    // Update wallet relationships if provided
    if (walletIds !== undefined) {
      if (!Array.isArray(walletIds)) {
        return NextResponse.json(
          { error: "walletIds must be an array" },
          { status: 400 }
        );
      }

      // Verify wallets exist
      if (walletIds.length > 0) {
        const { data: wallets, error: walletsError } = await supabaseAdmin
          .from("wallets")
          .select("id")
          .in("id", walletIds)
          .is("deleted_at", null);

        if (walletsError) throw walletsError;

        if (wallets.length !== walletIds.length) {
          return NextResponse.json(
            { error: "Some wallet IDs are invalid or deleted" },
            { status: 400 }
          );
        }
      }

      // Delete existing relationships
      const { error: deleteError } = await supabaseAdmin
        .from("launch_wallets")
        .delete()
        .eq("launch_id", id);

      if (deleteError) throw deleteError;

      // Insert new relationships
      if (walletIds.length > 0) {
        const launchWalletInserts = walletIds.map((walletId: string) => ({
          launch_id: id,
          wallet_id: walletId,
        }));

        const { error: insertError } = await supabaseAdmin
          .from("launch_wallets")
          .insert(launchWalletInserts);

        if (insertError) throw insertError;
      }
    }

    // Fetch updated launch with wallets
    const { data: finalLaunch } = await supabaseAdmin
      .from("launches")
      .select("*")
      .eq("id", id)
      .single();

    const { data: launchWallets } = await supabaseAdmin
      .from("launch_wallets")
      .select("wallet_id")
      .eq("launch_id", id);

    const finalWalletIds = (launchWallets || []).map((lw) => lw.wallet_id);

    return NextResponse.json(toFrontendLaunch(finalLaunch!, finalWalletIds));
  } catch (error: any) {
    console.error("Error updating launch:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update launch" },
      { status: 500 }
    );
  }
}

// DELETE /api/launches/[id] - Soft delete or hard delete a launch
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    console.log(`🗑️ DELETE request for launch: ${id}`);
    
    // Parse request body to check if keepStats is provided
    let keepStats = true; // Default: soft delete (keep stats)
    try {
      const contentType = request.headers.get("content-type");
      if (contentType?.includes("application/json")) {
        const body = await request.json();
        console.log(`📦 Request body:`, body);
        keepStats = body.keepStats !== undefined ? body.keepStats : true;
      }
    } catch (error) {
      console.log(`⚠️ No body or failed to parse body, using default keepStats=true`);
      // No body provided, use default
    }
    
    console.log(`🔧 Delete mode: ${keepStats ? "soft delete (keep stats)" : "hard delete"}`);

    if (keepStats) {
      // Soft delete (set deleted_at, keep P&L snapshots)
      console.log(`🔄 Soft deleting launch ${id}...`);
      const { data, error } = await supabaseAdmin
        .from("launches")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id)
        .is("deleted_at", null)
        .select();

      if (error) {
        console.error(`❌ Error soft deleting launch:`, error);
        if (error.code === "PGRST116") {
          return NextResponse.json({ error: "Launch not found" }, { status: 404 });
        }
        throw error;
      }

      console.log(`✅ Launch soft deleted successfully`);
      return NextResponse.json({ 
        success: true, 
        message: "Launch deleted (stats preserved)" 
      });
    } else {
      // Hard delete (remove launch and all P&L snapshots)
      console.log(`🗑️ Hard deleting launch ${id}...`);
      
      // First, delete all P&L snapshots for this launch
      console.log(`  → Deleting P&L snapshots...`);
      const { error: snapshotsError } = await supabaseAdmin
        .from("pnl_snapshots")
        .delete()
        .eq("launch_id", id);

      if (snapshotsError) {
        console.warn("⚠️ Error deleting P&L snapshots:", snapshotsError);
        // Continue anyway
      } else {
        console.log(`  ✅ P&L snapshots deleted`);
      }

      // Delete launch_wallets relationships
      console.log(`  → Deleting launch_wallets relationships...`);
      const { error: launchWalletsError } = await supabaseAdmin
        .from("launch_wallets")
        .delete()
        .eq("launch_id", id);

      if (launchWalletsError) {
        console.warn("⚠️ Error deleting launch_wallets:", launchWalletsError);
        // Continue anyway
      } else {
        console.log(`  ✅ Launch wallets relationships deleted`);
      }

      // Finally, delete the launch itself
      console.log(`  → Deleting launch...`);
      const { error: launchError } = await supabaseAdmin
        .from("launches")
        .delete()
        .eq("id", id);

      if (launchError) {
        console.error(`❌ Error deleting launch:`, launchError);
        if (launchError.code === "PGRST116") {
          return NextResponse.json({ error: "Launch not found" }, { status: 404 });
        }
        throw launchError;
      }

      console.log(`✅ Launch hard deleted successfully`);
      return NextResponse.json({ 
        success: true, 
        message: "Launch and all stats permanently deleted" 
      });
    }
  } catch (error: any) {
    console.error("Error deleting launch:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete launch" },
      { status: 500 }
    );
  }
}
