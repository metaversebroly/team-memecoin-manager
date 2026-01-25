import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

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

// GET /api/wallets/[id] - Get a specific wallet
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

    const { data: wallet, error } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("id", params.id)
      .eq("team_id", teamId)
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
    console.log("📝 PUT /api/wallets/[id] - Updating wallet:", params.id);
    const teamId = await getCurrentUserTeamId();
    console.log("🔍 Team ID:", teamId);
    
    if (!teamId) {
      // TEMPORARY: In dev mode, try to get the first team
      if (process.env.NODE_ENV === 'development') {
        console.warn("⚠️ No team ID found, trying fallback for dev mode");
        const { data: firstTeam } = await supabaseAdmin
          .from("teams")
          .select("id")
          .limit(1)
          .single();
        
        if (firstTeam) {
          const defaultTeamId = firstTeam.id;
          console.log("✅ Using fallback team:", defaultTeamId);
          
          const body = await request.json();
          const { label, type, address } = body;
          console.log("📦 Update data:", { label, type, address: address?.slice(0, 8) + "..." });
          
          // Verify wallet exists and belongs to default team
          const { data: existingWallet } = await supabaseAdmin
            .from("wallets")
            .select("id, address, team_id")
            .eq("id", params.id)
            .is("deleted_at", null)
            .maybeSingle();
          
          if (!existingWallet) {
            return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
          }
          
          // In dev mode, allow update even if team_id doesn't match (for testing)
          // But log a warning
          if (existingWallet.team_id !== defaultTeamId) {
            console.warn(`⚠️ Wallet belongs to different team (${existingWallet.team_id}), but allowing update in dev mode`);
          }
          
          // If address is being changed, check for duplicates
          if (address && address !== existingWallet.address) {
            const { data: duplicateWallet } = await supabaseAdmin
              .from("wallets")
              .select("id")
              .eq("address", address.trim())
              .is("deleted_at", null)
              .neq("id", params.id)
              .maybeSingle();
            
            if (duplicateWallet) {
              return NextResponse.json(
                { error: "Wallet address already exists" },
                { status: 409 }
              );
            }
          }
          
          const updateData: WalletUpdate = {};
          if (label !== undefined) updateData.label = label.trim();
          if (type !== undefined) updateData.type = type;
          if (address !== undefined) updateData.address = address.trim();
          
          console.log("💾 Updating wallet with data:", updateData);
          
          const { data: wallet, error: updateError } = await supabaseAdmin
            .from("wallets")
            .update(updateData)
            .eq("id", params.id)
            .select()
            .single();
          
          if (updateError) {
            console.error("❌ Update error:", updateError);
            throw updateError;
          }
          
          console.log("✅ Wallet updated successfully");
          return NextResponse.json(toFrontendWallet(wallet));
        }
      }
      
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { label, type, address } = body;
    console.log("📦 Update data:", { label, type, address: address?.slice(0, 8) + "..." });

    // Verify wallet belongs to team
    const { data: existingWallet } = await supabaseAdmin
      .from("wallets")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!existingWallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    // If address is being changed, check for duplicates
    if (address && address !== existingWallet.address) {
      const { data: duplicateWallet } = await supabaseAdmin
        .from("wallets")
        .select("id")
        .eq("address", address)
        .eq("team_id", teamId)
        .is("deleted_at", null)
        .neq("id", params.id)
        .single();

      if (duplicateWallet) {
        return NextResponse.json(
          { error: "Wallet address already exists in your team" },
          { status: 409 }
        );
      }
    }

    const updateData: WalletUpdate = {};
    if (label !== undefined) updateData.label = label.trim();
    if (type !== undefined) updateData.type = type;
    if (address !== undefined) updateData.address = address.trim();
    
    console.log("💾 Updating wallet with data:", updateData);

    const { data: wallet, error: updateError } = await supabaseAdmin
      .from("wallets")
      .update(updateData)
      .eq("id", params.id)
      .eq("team_id", teamId)
      .select()
      .single();

    if (updateError) {
      console.error("❌ Update error:", updateError);
      throw updateError;
    }
    
    console.log("✅ Wallet updated successfully:", wallet.id);
    return NextResponse.json(toFrontendWallet(wallet));
  } catch (error: any) {
    console.error("Error updating wallet:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update wallet" },
      { status: error.status || 500 }
    );
  }
}

// DELETE /api/wallets/[id] - Soft delete a wallet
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

    // Verify wallet belongs to team
    const { data: existingWallet } = await supabaseAdmin
      .from("wallets")
      .select("id")
      .eq("id", params.id)
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .single();

    if (!existingWallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    // Soft delete
    const { error: deleteError } = await supabaseAdmin
      .from("wallets")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", params.id)
      .eq("team_id", teamId);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting wallet:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete wallet" },
      { status: 500 }
    );
  }
}
