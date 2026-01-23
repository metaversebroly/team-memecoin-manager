import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type WalletInsert = Database["public"]["Tables"]["wallets"]["Insert"];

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
    const body = await request.json();
    const { wallets } = body;

    // Validation
    if (!wallets || !Array.isArray(wallets) || wallets.length === 0) {
      return NextResponse.json(
        { error: "wallets must be a non-empty array" },
        { status: 400 }
      );
    }

    // Limit bulk insert to 100 wallets at a time
    if (wallets.length > 100) {
      return NextResponse.json(
        { error: "Maximum 100 wallets per bulk request" },
        { status: 400 }
      );
    }

    // Validate each wallet
    const validatedWallets: WalletInsert[] = [];
    const errors: string[] = [];

    for (let i = 0; i < wallets.length; i++) {
      const wallet = wallets[i];
      const { address, label, type = "bundle" } = wallet;

      if (!address) {
        errors.push(`Wallet ${i + 1}: address is required`);
        continue;
      }

      if (!label) {
        errors.push(`Wallet ${i + 1}: label is required`);
        continue;
      }

      // Basic Solana address validation
      if (address.length < 32 || address.length > 44) {
        errors.push(`Wallet ${i + 1}: invalid Solana address format`);
        continue;
      }

      validatedWallets.push({
        address: address.trim(),
        label: label.trim(),
        type: type || "bundle",
      });
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { error: "Validation errors", details: errors },
        { status: 400 }
      );
    }

    // Check for duplicate addresses (in request and in DB)
    const addresses = validatedWallets.map((w) => w.address);
    const uniqueAddresses = new Set(addresses);

    if (uniqueAddresses.size !== addresses.length) {
      return NextResponse.json(
        { error: "Duplicate addresses found in request" },
        { status: 400 }
      );
    }

    // Check if any addresses already exist in DB
    const { data: existingWallets } = await supabaseAdmin
      .from("wallets")
      .select("address")
      .in("address", addresses)
      .is("deleted_at", null);

    if (existingWallets && existingWallets.length > 0) {
      const existingAddresses = existingWallets.map((w) => w.address);
      return NextResponse.json(
        {
          error: "Some addresses already exist",
          existingAddresses,
        },
        { status: 409 }
      );
    }

    // Bulk insert
    const { data: insertedWallets, error: insertError } = await supabaseAdmin
      .from("wallets")
      .insert(validatedWallets)
      .select();

    if (insertError) throw insertError;

    return NextResponse.json(
      {
        success: true,
        count: insertedWallets.length,
        wallets: (insertedWallets || []).map(toFrontendWallet),
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error bulk creating wallets:", error);
    return NextResponse.json(
      { error: error.message || "Failed to bulk create wallets" },
      { status: 500 }
    );
  }
}
