import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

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

// GET /api/wallets - List all active wallets
export async function GET(request: NextRequest) {
  try {
    const { data: wallets, error } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (error) throw error;

    return NextResponse.json((wallets || []).map(toFrontendWallet));
  } catch (error: any) {
    console.error("Error fetching wallets:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch wallets" },
      { status: 500 }
    );
  }
}

// POST /api/wallets - Create a new wallet
export async function POST(request: NextRequest) {
  try {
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

    // Basic Solana address validation (44 characters, base58)
    if (address.length < 32 || address.length > 44) {
      return NextResponse.json(
        { error: "Invalid Solana address format" },
        { status: 400 }
      );
    }

    // Check if address already exists (not deleted)
    const { data: existingWallet } = await supabaseAdmin
      .from("wallets")
      .select("id")
      .eq("address", address)
      .is("deleted_at", null)
      .single();

    if (existingWallet) {
      return NextResponse.json(
        { error: "Wallet address already exists" },
        { status: 409 }
      );
    }

    // Insert wallet
    const walletData: WalletInsert = {
      address: address.trim(),
      label: label.trim(),
      type: type || "bundle",
    };

    const { data: wallet, error: walletError } = await supabaseAdmin
      .from("wallets")
      .insert(walletData)
      .select()
      .single();

    if (walletError) throw walletError;

    return NextResponse.json(toFrontendWallet(wallet), { status: 201 });
  } catch (error: any) {
    console.error("Error creating wallet:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create wallet" },
      { status: 500 }
    );
  }
}
