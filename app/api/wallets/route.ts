import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, createServerClient } from "@/lib/supabase/server";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type WalletRow = Database["public"]["Tables"]["wallets"]["Row"];
type WalletInsert = Database["public"]["Tables"]["wallets"]["Insert"];

// Helper: Convert Supabase row to frontend format
function toFrontendWallet(row: WalletRow): any {
  return {
    id: row.id,
    address: row.address,
    label: row.label,
    type: row.type,
  };
}

// GET /api/wallets - List all active wallets for current team
export async function GET(request: NextRequest) {
  try {
    let teamId = await getCurrentUserTeamId();
    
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
          teamId = firstTeam.id;
          console.log("✅ Using fallback team for GET:", teamId);
        } else {
          console.warn("⚠️ No team found in dev mode, returning empty array");
          return NextResponse.json([]);
        }
      } else {
        return NextResponse.json(
          { error: "Unauthorized or no team found" },
          { status: 401 }
        );
      }
    }

    const { data: wallets, error } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("team_id", teamId)
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (error) throw error;

    console.log(`📦 Loaded ${wallets?.length || 0} wallets for team ${teamId}`);
    return NextResponse.json((wallets || []).map(toFrontendWallet));
  } catch (error: any) {
    console.error("Error fetching wallets:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallets" },
      { status: 500 }
    );
  }
}

// POST /api/wallets - Create a new wallet for current team
export async function POST(request: NextRequest) {
  try {
    console.log("📝 POST /api/wallets - Creating new wallet");
    const teamId = await getCurrentUserTeamId();
    console.log("🔍 Team ID:", teamId);
    
    if (!teamId) {
      // TEMPORARY: In dev mode, try to create/get a default team
      if (process.env.NODE_ENV === 'development') {
        console.warn("⚠️ No team ID found, trying to create/get default team (dev mode)");
        // Try to get or create a default team
        const { data: existingTeam } = await supabaseAdmin
          .from("teams")
          .select("id")
          .limit(1)
          .single();
        
        if (existingTeam) {
          const defaultTeamId = existingTeam.id;
          console.log("✅ Using existing default team:", defaultTeamId);
          // Continue with defaultTeamId
          const body = await request.json();
          const { address, label, type = "bundle" } = body;
          
          // Validation
          if (!address) {
            return NextResponse.json(
              { error: "address is required" },
              { status: 400 }
            );
          }
          
          if (!label) {
            return NextResponse.json(
              { error: "label is required" },
              { status: 400 }
            );
          }
          
          // Basic Solana address validation
          if (address.length < 32 || address.length > 44) {
            return NextResponse.json(
              { error: "Invalid Solana address format" },
              { status: 400 }
            );
          }
          
          // Check if address already exists (including soft-deleted)
          const { data: existingWallet } = await supabaseAdmin
            .from("wallets")
            .select("id, team_id, label, type, address, deleted_at")
            .eq("address", address.trim())
            .maybeSingle();
          
          if (existingWallet) {
            if (existingWallet.team_id === defaultTeamId) {
              if (existingWallet.deleted_at) {
                // Wallet is soft-deleted, restore it
                console.log("♻️ Wallet is soft-deleted (dev mode), restoring it:", existingWallet.id);
                
                const updateData: WalletUpdate = {
                  deleted_at: null,
                  label: label.trim(),
                  type: type || "bundle",
                };
                
                const { data: restoredWallet, error: restoreError } = await supabaseAdmin
                  .from("wallets")
                  .update(updateData)
                  .eq("id", existingWallet.id)
                  .select()
                  .single();
                
                if (restoreError) {
                  console.error("❌ Error restoring wallet:", restoreError);
                  throw restoreError;
                }
                
                console.log("✅ Wallet restored successfully (dev mode):", restoredWallet.id);
                return NextResponse.json(toFrontendWallet(restoredWallet), { status: 200 });
              } else {
                // Wallet already exists and is active for this team
                console.log("✅ Wallet already exists for this team (dev mode), returning existing wallet");
                return NextResponse.json(toFrontendWallet(existingWallet), { status: 200 });
              }
            } else {
              if (existingWallet.deleted_at) {
                // Wallet is soft-deleted for another team, restore for current team
                console.log("♻️ Wallet is soft-deleted for different team (dev mode), restoring for current team");
                
                const updateData: WalletUpdate = {
                  deleted_at: null,
                  team_id: defaultTeamId,
                  label: label.trim(),
                  type: type || "bundle",
                };
                
                const { data: restoredWallet, error: restoreError } = await supabaseAdmin
                  .from("wallets")
                  .update(updateData)
                  .eq("id", existingWallet.id)
                  .select()
                  .single();
                
                if (restoreError) {
                  console.error("❌ Error restoring wallet:", restoreError);
                  throw restoreError;
                }
                
                console.log("✅ Wallet restored for current team (dev mode):", restoredWallet.id);
                return NextResponse.json(toFrontendWallet(restoredWallet), { status: 200 });
              } else {
                // Wallet is active for another team - transfer it to current team (dev mode)
                console.log("🔄 Wallet exists for different team (dev mode), transferring to current team");
                
                const updateData: WalletUpdate = {
                  team_id: defaultTeamId, // Transfer to current team
                  label: label.trim(),
                  type: type || "bundle",
                };
                
                const { data: transferredWallet, error: transferError } = await supabaseAdmin
                  .from("wallets")
                  .update(updateData)
                  .eq("id", existingWallet.id)
                  .select()
                  .single();
                
                if (transferError) {
                  console.error("❌ Error transferring wallet:", transferError);
                  throw transferError;
                }
                
                console.log("✅ Wallet transferred to current team (dev mode):", transferredWallet.id);
                return NextResponse.json(toFrontendWallet(transferredWallet), { status: 200 });
              }
            }
          }
          
          const walletData: WalletInsert = {
            address: address.trim(),
            label: label.trim(),
            type: type || "bundle",
            team_id: defaultTeamId,
          };
          
          const { data: wallet, error: walletError } = await supabaseAdmin
            .from("wallets")
            .insert(walletData)
            .select()
            .single();
          
          if (walletError) {
            console.error("Error inserting wallet:", walletError);
            throw walletError;
          }
          
          return NextResponse.json(toFrontendWallet(wallet), { status: 201 });
        } else {
          console.error("❌ No team found in dev mode fallback");
          return NextResponse.json(
            { error: "No team found. Please ensure you have a team set up." },
            { status: 500 }
          );
        }
      }
      
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { address, label, type = "bundle" } = body;
    console.log("📦 Wallet data received:", { address: address?.slice(0, 8) + "...", label, type });

    // Validation
    if (!address) {
      return NextResponse.json(
        { error: "address is required" },
        { status: 400 }
      );
    }

    if (!label) {
      return NextResponse.json(
        { error: "label is required" },
        { status: 400 }
      );
    }

    // Basic Solana address validation (44 characters, base58)
    if (address.length < 32 || address.length > 44) {
      return NextResponse.json(
        { error: "Invalid Solana address format" },
        { status: 400 }
      );
    }

    // Check if address already exists (including soft-deleted wallets)
    // We need to check both deleted and non-deleted because of UNIQUE constraint
    const { data: existingWalletAny, error: checkError } = await supabaseAdmin
      .from("wallets")
      .select("id, team_id, label, type, address, deleted_at")
      .eq("address", address.trim())
      .maybeSingle();

    console.log("🔍 Checking for existing wallet (any status):", { 
      address: address.trim().slice(0, 8) + "...", 
      found: !!existingWalletAny,
      teamId: existingWalletAny?.team_id,
      currentTeamId: teamId,
      isDeleted: !!existingWalletAny?.deleted_at,
      checkError: checkError?.message 
    });

    if (existingWalletAny) {
      // Check if it belongs to the same team
      if (existingWalletAny.team_id === teamId) {
        // Wallet exists for this team
        if (existingWalletAny.deleted_at) {
          // Wallet is soft-deleted, restore it and update fields
          console.log("♻️ Wallet is soft-deleted, restoring it:", existingWalletAny.id);
          
          const updateData: WalletUpdate = {
            deleted_at: null, // Restore wallet
            label: label.trim(),
            type: type || "bundle",
          };
          
          const { data: restoredWallet, error: restoreError } = await supabaseAdmin
            .from("wallets")
            .update(updateData)
            .eq("id", existingWalletAny.id)
            .select()
            .single();
          
          if (restoreError) {
            console.error("❌ Error restoring wallet:", restoreError);
            throw restoreError;
          }
          
          console.log("✅ Wallet restored successfully:", restoredWallet.id);
          return NextResponse.json(toFrontendWallet(restoredWallet), { status: 200 });
        } else {
          // Wallet already exists and is active, return it
          console.log("✅ Wallet already exists for this team, returning existing wallet:", existingWalletAny.id);
          return NextResponse.json(toFrontendWallet(existingWalletAny), { status: 200 });
        }
      } else {
        // Wallet exists but belongs to different team
        if (existingWalletAny.deleted_at) {
          // Wallet is soft-deleted for another team, we can restore it for current team
          // But wait, team_id is different, so we need to update team_id too
          console.log("♻️ Wallet is soft-deleted for different team, restoring for current team:", existingWalletAny.id);
          
          const updateData: WalletUpdate = {
            deleted_at: null, // Restore wallet
            team_id: teamId, // Change to current team
            label: label.trim(),
            type: type || "bundle",
          };
          
          const { data: restoredWallet, error: restoreError } = await supabaseAdmin
            .from("wallets")
            .update(updateData)
            .eq("id", existingWalletAny.id)
            .select()
            .single();
          
          if (restoreError) {
            console.error("❌ Error restoring wallet:", restoreError);
            throw restoreError;
          }
          
          console.log("✅ Wallet restored for current team:", restoredWallet.id);
          return NextResponse.json(toFrontendWallet(restoredWallet), { status: 200 });
        } else {
          // Wallet is active for another team - transfer it to current team
          console.log("🔄 Wallet exists for different team, transferring to current team:", existingWalletAny.id);
          
          const updateData: WalletUpdate = {
            team_id: teamId, // Transfer to current team
            label: label.trim(),
            type: type || "bundle",
          };
          
          const { data: transferredWallet, error: transferError } = await supabaseAdmin
            .from("wallets")
            .update(updateData)
            .eq("id", existingWalletAny.id)
            .select()
            .single();
          
          if (transferError) {
            console.error("❌ Error transferring wallet:", transferError);
            throw transferError;
          }
          
          console.log("✅ Wallet transferred to current team:", transferredWallet.id);
          return NextResponse.json(toFrontendWallet(transferredWallet), { status: 200 });
        }
      }
    }

    // Insert wallet with team_id
    const walletData: WalletInsert = {
      address: address.trim(),
      label: label.trim(),
      type: type || "bundle",
      team_id: teamId,
    };
    console.log("💾 Inserting wallet with data:", { ...walletData, address: walletData.address.slice(0, 8) + "..." });

    const { data: wallet, error: walletError } = await supabaseAdmin
      .from("wallets")
      .insert(walletData)
      .select()
      .single();
    
    console.log("✅ Wallet inserted successfully:", wallet?.id);

    if (walletError) {
      console.error("Error inserting wallet:", walletError);
      // Handle duplicate key error specifically
      if (walletError.code === '23505') { // PostgreSQL unique violation
        console.log("🔄 Duplicate key error, trying to fetch and restore existing wallet...");
        // Try to fetch the existing wallet (including soft-deleted)
        const { data: existingWallet } = await supabaseAdmin
          .from("wallets")
          .select("id, team_id, label, type, address, deleted_at")
          .eq("address", address.trim())
          .maybeSingle();
        
        if (existingWallet) {
          if (existingWallet.deleted_at) {
            // Wallet is soft-deleted, restore it
            console.log("♻️ Found soft-deleted wallet, restoring it:", existingWallet.id);
            
            const updateData: WalletUpdate = {
              deleted_at: null,
              team_id: teamId,
              label: label.trim(),
              type: type || "bundle",
            };
            
            const { data: restoredWallet, error: restoreError } = await supabaseAdmin
              .from("wallets")
              .update(updateData)
              .eq("id", existingWallet.id)
              .select()
              .single();
            
            if (restoreError) {
              console.error("❌ Error restoring wallet:", restoreError);
              throw restoreError;
            }
            
            console.log("✅ Wallet restored successfully:", restoredWallet.id);
            return NextResponse.json(toFrontendWallet(restoredWallet), { status: 200 });
          } else if (existingWallet.team_id === teamId) {
            console.log("✅ Found existing active wallet for same team, returning it");
            return NextResponse.json(toFrontendWallet(existingWallet), { status: 200 });
          } else {
            // Wallet is active for another team - transfer it to current team
            console.log("🔄 Wallet exists for different team, transferring to current team:", existingWallet.id);
            
            const updateData: WalletUpdate = {
              team_id: teamId, // Transfer to current team
              label: label.trim(),
              type: type || "bundle",
            };
            
            const { data: transferredWallet, error: transferError } = await supabaseAdmin
              .from("wallets")
              .update(updateData)
              .eq("id", existingWallet.id)
              .select()
              .single();
            
            if (transferError) {
              console.error("❌ Error transferring wallet:", transferError);
              throw transferError;
            }
            
            console.log("✅ Wallet transferred to current team:", transferredWallet.id);
            return NextResponse.json(toFrontendWallet(transferredWallet), { status: 200 });
          }
        } else {
          // Wallet exists but we couldn't fetch it properly - try to restore/transfer
          console.log("⚠️ Wallet exists but status unclear, attempting to restore/transfer");
          
          // Try to fetch again with all statuses
          const { data: anyWallet } = await supabaseAdmin
            .from("wallets")
            .select("id, team_id, label, type, address, deleted_at")
            .eq("address", address.trim())
            .maybeSingle();
          
          if (anyWallet) {
            const updateData: WalletUpdate = {
              deleted_at: null,
              team_id: teamId,
              label: label.trim(),
              type: type || "bundle",
            };
            
            const { data: restoredWallet, error: restoreError } = await supabaseAdmin
              .from("wallets")
              .update(updateData)
              .eq("id", anyWallet.id)
              .select()
              .single();
            
            if (!restoreError) {
              console.log("✅ Wallet restored/transferred:", restoredWallet.id);
              return NextResponse.json(toFrontendWallet(restoredWallet), { status: 200 });
            }
          }
          
          // If all else fails, return error
          return NextResponse.json(
            { error: "This wallet address is already in use" },
            { status: 409 }
          );
        }
      }
      throw walletError;
    }

    return NextResponse.json(toFrontendWallet(wallet), { status: 201 });
  } catch (error: any) {
    console.error("Error creating wallet:", error);
    
    // Extract more detailed error message
    let errorMessage = "Failed to create wallet";
    if (error.message) {
      errorMessage = error.message;
    } else if (error.code === '23505') {
      errorMessage = "This wallet address is already in use";
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: error.status || 500 }
    );
  }
}
