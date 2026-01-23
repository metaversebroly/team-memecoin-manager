import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type LaunchRow = Database["public"]["Tables"]["launches"]["Row"];
type LaunchInsert = Database["public"]["Tables"]["launches"]["Insert"];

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

// GET /api/launches - List all active launches
export async function GET(request: NextRequest) {
  try {
    // Get all active launches
    const { data: launches, error: launchesError } = await supabaseAdmin
      .from("launches")
      .select("*")
      .is("deleted_at", null)
      .order("launched_at", { ascending: false });

    if (launchesError) throw launchesError;

    // Get wallet IDs for each launch
    const launchesWithWallets = await Promise.all(
      (launches || []).map(async (launch) => {
        const { data: launchWallets } = await supabaseAdmin
          .from("launch_wallets")
          .select("wallet_id")
          .eq("launch_id", launch.id);

        const walletIds = (launchWallets || []).map((lw) => lw.wallet_id);
        return toFrontendLaunch(launch, walletIds);
      })
    );

    return NextResponse.json(launchesWithWallets);
  } catch (error: any) {
    console.error("Error fetching launches:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch launches" },
      { status: 500 }
    );
  }
}

// POST /api/launches - Create a new launch
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      tokenContract,
      tokenTicker,
      tokenName,
      tokenLogo,
      walletIds,
      launchedAt,
      status = "active",
    } = body;

    // Validation
    if (!tokenContract) {
      return NextResponse.json(
        { error: "tokenContract is required" },
        { status: 400 }
      );
    }

    if (!walletIds || !Array.isArray(walletIds) || walletIds.length === 0) {
      return NextResponse.json(
        { error: "walletIds must be a non-empty array" },
        { status: 400 }
      );
    }

    // Verify wallets exist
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

    // Insert launch
    const launchData: LaunchInsert = {
      token_contract: tokenContract,
      token_ticker: tokenTicker || null,
      token_name: tokenName || null,
      token_logo: tokenLogo || null,
      launched_at: launchedAt ? new Date(launchedAt).toISOString() : new Date().toISOString(),
      status: status,
    };

    const { data: launch, error: launchError } = await supabaseAdmin
      .from("launches")
      .insert(launchData)
      .select()
      .single();

    if (launchError) throw launchError;

    // Insert launch_wallets relationships
    const launchWalletInserts = walletIds.map((walletId: string) => ({
      launch_id: launch.id,
      wallet_id: walletId,
    }));

    const { error: launchWalletsError } = await supabaseAdmin
      .from("launch_wallets")
      .insert(launchWalletInserts);

    if (launchWalletsError) throw launchWalletsError;

    return NextResponse.json(toFrontendLaunch(launch, walletIds), { status: 201 });
  } catch (error: any) {
    console.error("Error creating launch:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create launch" },
      { status: 500 }
    );
  }
}
