import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getCurrentUserTeamId } from "@/lib/supabase/team-helper";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type WalletInsert = Database["public"]["Tables"]["wallets"]["Insert"];
type WalletUpdate = Database["public"]["Tables"]["wallets"]["Update"];

// Helper: Convert Supabase row to frontend format
function toFrontendWallet(row: any): any {
  return {
    id: row.id,
    address: row.address,
    label: row.label,
    type: row.type,
  };
}

// POST /api/wallets/bulk - Create multiple wallets at once
export async function POST(request: NextRequest) {
  try {
    const teamId = await getCurrentUserTeamId();
    
    if (!teamId) {
      // TEMPORARY: In dev mode, try to use first available team
      if (process.env.NODE_ENV === 'development') {
        console.warn("⚠️ No team ID found, trying to use first team (dev mode)");
        const { data: existingTeam } = await supabaseAdmin
          .from("teams")
          .select("id")
          .limit(1)
          .single();
        
        if (existingTeam) {
          const defaultTeamId = existingTeam.id;
          console.log("✅ Using existing default team:", defaultTeamId);
          
          const body = await request.json();
          const { wallets } = body;
          
          if (!Array.isArray(wallets) || wallets.length === 0) {
            return NextResponse.json(
              { error: "wallets must be a non-empty array" },
              { status: 400 }
            );
          }
          
          // Validate all wallets
          const walletInserts: WalletInsert[] = wallets.map((wallet: any) => {
            const { address, label, type = "bundle" } = wallet;
            
            if (!address || !label) {
              throw new Error("Each wallet must have address and label");
            }
            
            if (address.length < 32 || address.length > 44) {
              throw new Error(`Invalid Solana address format: ${address}`);
            }
            
            return {
              address: address.trim(),
              label: label.trim(),
              type: type || "bundle",
              team_id: defaultTeamId,
            };
          });
          
          // Check for duplicates within the batch
          const addresses = walletInserts.map((w) => w.address);
          const uniqueAddresses = new Set(addresses);
          if (addresses.length !== uniqueAddresses.size) {
            return NextResponse.json(
              { error: "Duplicate addresses in batch" },
              { status: 400 }
            );
          }
          
          // Check for existing wallets (including soft-deleted)
          const { data: existingWallets } = await supabaseAdmin
            .from("wallets")
            .select("id, address, team_id, deleted_at")
            .in("address", addresses);
          
          const restoredWallets: any[] = [];
          const activeWallets: any[] = [];
          const walletsToInsert: WalletInsert[] = [];
          
          if (existingWallets && existingWallets.length > 0) {
            const existingAddresses = new Set(existingWallets.map(w => w.address));
            
            for (const walletInsert of walletInserts) {
              const existing = existingWallets.find(w => w.address === walletInsert.address);
              
              if (existing) {
                if (existing.deleted_at) {
                  // Wallet is soft-deleted, restore it
                  console.log(`♻️ Restoring soft-deleted wallet: ${walletInsert.address.slice(0, 8)}...`);
                  
                  const updateData: WalletUpdate = {
                    deleted_at: null,
                    team_id: defaultTeamId,
                    label: walletInsert.label,
                    type: walletInsert.type,
                  };
                  
                  const { data: restored, error: restoreError } = await supabaseAdmin
                    .from("wallets")
                    .update(updateData)
                    .eq("id", existing.id)
                    .select()
                    .single();
                  
                  if (restoreError) {
                    console.error(`❌ Error restoring wallet ${walletInsert.address}:`, restoreError);
                    throw restoreError;
                  }
                  
                  restoredWallets.push(restored);
                } else {
                  // Wallet is active, return it
                  console.log(`✅ Wallet already active: ${walletInsert.address.slice(0, 8)}...`);
                  const { data: activeWallet } = await supabaseAdmin
                    .from("wallets")
                    .select("*")
                    .eq("id", existing.id)
                    .single();
                  
                  if (activeWallet) {
                    activeWallets.push(activeWallet);
                  }
                }
              } else {
                // New wallet, add to insert list
                walletsToInsert.push(walletInsert);
              }
            }
          } else {
            // No existing wallets, insert all
            walletsToInsert.push(...walletInserts);
          }
          
          // Insert new wallets if any
          let insertedWallets: any[] = [];
          if (walletsToInsert.length > 0) {
            const { data: inserted, error: insertError } = await supabaseAdmin
              .from("wallets")
              .insert(walletsToInsert)
              .select();
            
            if (insertError) {
              console.error("❌ Error inserting new wallets:", insertError);
              throw insertError;
            }
            
            insertedWallets = inserted || [];
          }
          
          // Combine restored, active, and newly inserted wallets
          const allWallets = [...restoredWallets, ...activeWallets, ...insertedWallets];
          
          if (allWallets.length === 0) {
            return NextResponse.json(
              { error: "No wallets were added" },
              { status: 400 }
            );
          }
          
          return NextResponse.json(
            allWallets.map(toFrontendWallet),
            { status: 201 }
          );
        }
      }
      
      return NextResponse.json(
        { error: "Unauthorized or no team found" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { wallets } = body;

    if (!Array.isArray(wallets) || wallets.length === 0) {
      return NextResponse.json(
        { error: "wallets must be a non-empty array" },
        { status: 400 }
      );
    }

    // Validate all wallets
    const walletInserts: WalletInsert[] = wallets.map((wallet: any) => {
      const { address, label, type = "bundle" } = wallet;

      if (!address || !label) {
        throw new Error("Each wallet must have address and label");
      }

      if (address.length < 32 || address.length > 44) {
        throw new Error(`Invalid Solana address format: ${address}`);
      }

      return {
        address: address.trim(),
        label: label.trim(),
        type: type || "bundle",
        team_id: teamId,
      };
    });

    // Check for duplicates within the batch
    const addresses = walletInserts.map((w) => w.address);
    const uniqueAddresses = new Set(addresses);
    if (addresses.length !== uniqueAddresses.size) {
      return NextResponse.json(
        { error: "Duplicate addresses in batch" },
        { status: 400 }
      );
    }

    // Check for existing wallets (including soft-deleted)
    const { data: existingWallets } = await supabaseAdmin
      .from("wallets")
      .select("id, address, team_id, deleted_at")
      .in("address", addresses);
    
    const restoredWallets: any[] = [];
    const activeWallets: any[] = [];
    const walletsToInsert: WalletInsert[] = [];
    
    if (existingWallets && existingWallets.length > 0) {
      const existingAddresses = new Set(existingWallets.map(w => w.address));
      
      for (const walletInsert of walletInserts) {
        const existing = existingWallets.find(w => w.address === walletInsert.address);
        
        if (existing) {
          if (existing.deleted_at) {
            // Wallet is soft-deleted, restore it
            console.log(`♻️ Restoring soft-deleted wallet: ${walletInsert.address.slice(0, 8)}...`);
            
            const updateData: WalletUpdate = {
              deleted_at: null,
              team_id: teamId,
              label: walletInsert.label,
              type: walletInsert.type,
            };
            
            const { data: restored, error: restoreError } = await supabaseAdmin
              .from("wallets")
              .update(updateData)
              .eq("id", existing.id)
              .select()
              .single();
            
            if (restoreError) {
              console.error(`❌ Error restoring wallet ${walletInsert.address}:`, restoreError);
              throw restoreError;
            }
            
            restoredWallets.push(restored);
          } else {
            // Wallet is active, return it
            console.log(`✅ Wallet already active: ${walletInsert.address.slice(0, 8)}...`);
            const { data: activeWallet } = await supabaseAdmin
              .from("wallets")
              .select("*")
              .eq("id", existing.id)
              .single();
            
            if (activeWallet) {
              activeWallets.push(activeWallet);
            }
          }
        } else {
          // New wallet, add to insert list
          walletsToInsert.push(walletInsert);
        }
      }
    } else {
      // No existing wallets, insert all
      walletsToInsert.push(...walletInserts);
    }
    
    // Insert new wallets if any
    let insertedWallets: any[] = [];
    if (walletsToInsert.length > 0) {
      const { data: inserted, error: insertError } = await supabaseAdmin
        .from("wallets")
        .insert(walletsToInsert)
        .select();
      
      if (insertError) {
        // Handle unique constraint violation by checking for soft-deleted wallets
        if (insertError.code === '23505' && insertError.message.includes('wallets_address_key')) {
          console.warn("⚠️ Unique constraint violation, checking for soft-deleted wallets...");
          
          // Get all wallets (including soft-deleted) for these addresses
          const { data: allExisting } = await supabaseAdmin
            .from("wallets")
            .select("id, address, team_id, deleted_at")
            .in("address", addresses);
          
          // Try to restore soft-deleted ones and retry insert for truly new ones
          const stillToInsert: WalletInsert[] = [];
          
          for (const walletInsert of walletsToInsert) {
            const existing = allExisting?.find(w => w.address === walletInsert.address);
            
            if (existing) {
              if (existing.deleted_at) {
                // Restore it
                const updateData: WalletUpdate = {
                  deleted_at: null,
                  team_id: teamId,
                  label: walletInsert.label,
                  type: walletInsert.type,
                };
                
                const { data: restored } = await supabaseAdmin
                  .from("wallets")
                  .update(updateData)
                  .eq("id", existing.id)
                  .select()
                  .single();
                
                if (restored) restoredWallets.push(restored);
              }
              // If active, skip (shouldn't happen but handle gracefully)
            } else {
              stillToInsert.push(walletInsert);
            }
          }
          
          // Insert remaining new wallets
          if (stillToInsert.length > 0) {
            const { data: inserted, error: retryError } = await supabaseAdmin
              .from("wallets")
              .insert(stillToInsert)
              .select();
            
            if (retryError) throw retryError;
            insertedWallets = inserted || [];
          }
        } else {
          throw insertError;
        }
      } else {
        insertedWallets = inserted || [];
      }
    }
    
    // Combine restored, active, and newly inserted wallets
    const allWallets = [...restoredWallets, ...activeWallets, ...insertedWallets];
    
    if (allWallets.length === 0) {
      return NextResponse.json(
        { error: "No wallets were added" },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      allWallets.map(toFrontendWallet),
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating wallets in bulk:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create wallets" },
      { status: 500 }
    );
  }
}
