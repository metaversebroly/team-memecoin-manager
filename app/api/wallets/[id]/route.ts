import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type WalletRow = Database["public"]["Tables"]["wallets"]["Row"];
type WalletUpdate = Database["public"]["Tables"]["wallets"]["Update"];

// Helper: Convert Supabase row to frontend format
function toFrontendWallet(row: WalletRow): any {
  return {
    id: row.id,
    address: row.address,
    label: row.label,
    type: row.type,
  };
}

// GET /api/wallets/[id] - Get a single wallet
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const { data: wallet, error } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json(toFrontendWallet(wallet));
  } catch (error: any) {
    console.error("Error fetching wallet:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallet" },
      { status: 500 }
    );
  }
}

// PUT /api/wallets/[id] - Update a wallet
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { address, label, type } = body;

    // Check if wallet exists
    const { data: existingWallet, error: checkError } = await supabaseAdmin
      .from("wallets")
      .select("id, address")
      .eq("id", id)
      .is("deleted_at", null)
      .single();

    if (checkError || !existingWallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    // Build update object
    const updateData: WalletUpdate = {};
    if (address !== undefined) {
      // Basic Solana address validation
      if (address.length < 32 || address.length > 44) {
        return NextResponse.json(
          { error: "Invalid Solana address format" },
          { status: 400 }
        );
      }

      // Check if new address already exists (if different from current)
      if (address !== existingWallet.address) {
        const { data: duplicateWallet } = await supabaseAdmin
          .from("wallets")
          .select("id")
          .eq("address", address.trim())
          .is("deleted_at", null)
          .single();

        if (duplicateWallet) {
          return NextResponse.json(
            { error: "Wallet address already exists" },
            { status: 409 }
          );
        }
      }

      updateData.address = address.trim();
    }
    if (label !== undefined) updateData.label = label.trim();
    if (type !== undefined) updateData.type = type;

    if (Object.keys(updateData).length === 0) {
      // No changes, return existing wallet
      const { data: wallet } = await supabaseAdmin
        .from("wallets")
        .select("*")
        .eq("id", id)
        .single();
      return NextResponse.json(toFrontendWallet(wallet!));
    }

    // Update wallet
    const { data: updatedWallet, error: updateError } = await supabaseAdmin
      .from("wallets")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (updateError) throw updateError;

    return NextResponse.json(toFrontendWallet(updatedWallet));
  } catch (error: any) {
    console.error("Error updating wallet:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update wallet" },
      { status: 500 }
    );
  }
}

// DELETE /api/wallets/[id] - Soft delete a wallet
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Check if wallet is used in any active launches
    const { data: launchWallets } = await supabaseAdmin
      .from("launch_wallets")
      .select("launch_id")
      .eq("wallet_id", id)
      .limit(1);

    if (launchWallets && launchWallets.length > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete wallet: it is used in one or more launches",
          launches: launchWallets.map((lw) => lw.launch_id),
        },
        { status: 409 }
      );
    }

    // Soft delete (set deleted_at)
    const { error } = await supabaseAdmin
      .from("wallets")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .is("deleted_at", null);

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json({ success: true, message: "Wallet deleted" });
  } catch (error: any) {
    console.error("Error deleting wallet:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete wallet" },
      { status: 500 }
    );
  }
}
