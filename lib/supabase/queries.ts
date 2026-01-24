// Helper functions for common Supabase queries
import { supabaseAdmin } from "./server";
import type { Database } from "./types";

type TeamMember = Database["public"]["Tables"]["team_members"]["Row"];
type Wallet = Database["public"]["Tables"]["wallets"]["Row"];
type Launch = Database["public"]["Tables"]["launches"]["Row"];
type PnLSnapshot = Database["public"]["Tables"]["pnl_snapshots"]["Row"];
type TeamStats = Database["public"]["Tables"]["team_stats"]["Row"];

/**
 * Get all active (non-deleted) team members
 */
export async function getTeamMembers(): Promise<TeamMember[]> {
  const { data, error } = await supabaseAdmin
    .from("team_members")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Get all active (non-deleted) wallets
 */
export async function getWallets(): Promise<Wallet[]> {
  const { data, error } = await supabaseAdmin
    .from("wallets")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Get all active (non-deleted) launches
 */
export async function getLaunches(): Promise<Launch[]> {
  const { data, error } = await supabaseAdmin
    .from("launches")
    .select("*")
    .is("deleted_at", null)
    .order("launched_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get wallets for a specific launch
 */
export async function getLaunchWallets(launchId: string): Promise<Wallet[]> {
  const { data, error } = await supabaseAdmin
    .from("launch_wallets")
    .select("wallets(*)")
    .eq("launch_id", launchId);

  if (error) throw error;
  return (data || []).map((item: any) => item.wallets).filter(Boolean);
}

/**
 * Get latest P&L snapshot for a launch-wallet pair
 */
export async function getLatestPnLSnapshot(
  launchId: string,
  walletId: string
): Promise<PnLSnapshot | null> {
  const { data, error } = await supabaseAdmin
    .from("pnl_snapshots")
    .select("*")
    .eq("launch_id", launchId)
    .eq("wallet_id", walletId)
    .order("calculated_at", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // No rows found
    throw error;
  }
  return data;
}

/**
 * Get all latest P&L snapshots for a launch (one per wallet)
 */
export async function getLaunchPnLSnapshots(launchId: string): Promise<PnLSnapshot[]> {
  // Get latest snapshot per wallet for this launch
  const { data, error } = await supabaseAdmin
    .from("pnl_snapshots")
    .select("*")
    .eq("launch_id", launchId)
    .order("calculated_at", { ascending: false });

  if (error) throw error;

  // Group by wallet_id and keep only the latest for each wallet
  const latestByWallet = new Map<string, PnLSnapshot>();
  for (const snapshot of data || []) {
    const existing = latestByWallet.get(snapshot.wallet_id);
    if (!existing || new Date(snapshot.calculated_at) > new Date(existing.calculated_at)) {
      latestByWallet.set(snapshot.wallet_id, snapshot);
    }
  }

  return Array.from(latestByWallet.values());
}

/**
 * Get team stats (singleton)
 */
export async function getTeamStats(): Promise<TeamStats | null> {
  const { data, error } = await supabaseAdmin
    .from("team_stats")
    .select("*")
    .limit(1)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data;
}

/**
 * Get all P&L snapshots for a specific wallet (across all launches)
 * Returns latest snapshot per launch
 */
export async function getWalletPnLSnapshots(walletId: string): Promise<PnLSnapshot[]> {
  const { data, error } = await supabaseAdmin
    .from("pnl_snapshots")
    .select("*")
    .eq("wallet_id", walletId)
    .order("calculated_at", { ascending: false });

  if (error) throw error;

  // Group by launch_id and keep only the latest for each launch
  const latestByLaunch = new Map<string, PnLSnapshot>();
  for (const snapshot of data || []) {
    const existing = latestByLaunch.get(snapshot.launch_id);
    if (!existing || new Date(snapshot.calculated_at) > new Date(existing.calculated_at)) {
      latestByLaunch.set(snapshot.launch_id, snapshot);
    }
  }

  return Array.from(latestByLaunch.values());
}

/**
 * Get aggregated P&L for a wallet across all launches
 */
export async function getWalletAggregatedPnL(walletId: string): Promise<{
  totalSOLSpent: number;
  totalSOLReceived: number;
  totalRealizedPnL: number;
  totalUnrealizedPnL: number;
  totalPnL: number;
  launchesCount: number;
  launches: Array<{
    launchId: string;
    tokenTicker: string | null;
    tokenName: string | null;
    realizedPnL: number;
    unrealizedPnL: number;
    totalPnL: number;
    launchedAt: string;
    status: string;
  }>;
}> {
  // Get all latest snapshots for this wallet
  const snapshots = await getWalletPnLSnapshots(walletId);

  // Get launches info for these snapshots
  const launchIds = [...new Set(snapshots.map(s => s.launch_id))];
  const { data: launches, error: launchesError } = await supabaseAdmin
    .from("launches")
    .select("id, token_ticker, token_name, launched_at, status")
    .in("id", launchIds)
    .is("deleted_at", null);

  if (launchesError) throw launchesError;

  // Create launch map
  const launchMap = new Map(
    (launches || []).map(l => [l.id, l])
  );

  // Aggregate totals
  let totalSOLSpent = 0;
  let totalSOLReceived = 0;
  let totalRealizedPnL = 0;
  let totalUnrealizedPnL = 0;
  let totalPnL = 0;

  // Build launches array with P&L
  const launchesWithPnL = snapshots.map(snapshot => {
    const launch = launchMap.get(snapshot.launch_id);
    if (!launch) return null;

    const realizedPnL = parseFloat(snapshot.realized_pnl?.toString() || "0");
    const unrealizedPnL = parseFloat(snapshot.unrealized_pnl?.toString() || "0");
    const total = parseFloat(snapshot.total_pnl?.toString() || "0");
    const solSpent = parseFloat(snapshot.total_sol_spent?.toString() || "0");
    const solReceived = parseFloat(snapshot.total_sol_received?.toString() || "0");

    totalSOLSpent += solSpent;
    totalSOLReceived += solReceived;
    totalRealizedPnL += realizedPnL;
    totalUnrealizedPnL += unrealizedPnL;
    totalPnL += total;

    return {
      launchId: snapshot.launch_id,
      tokenTicker: launch.token_ticker,
      tokenName: launch.token_name,
      realizedPnL,
      unrealizedPnL,
      totalPnL: total,
      launchedAt: launch.launched_at,
      status: launch.status,
    };
  }).filter(Boolean) as Array<{
    launchId: string;
    tokenTicker: string | null;
    tokenName: string | null;
    realizedPnL: number;
    unrealizedPnL: number;
    totalPnL: number;
    launchedAt: string;
    status: string;
  }>;

  return {
    totalSOLSpent,
    totalSOLReceived,
    totalRealizedPnL,
    totalUnrealizedPnL,
    totalPnL,
    launchesCount: launchesWithPnL.length,
    launches: launchesWithPnL.sort((a, b) => 
      new Date(b.launchedAt).getTime() - new Date(a.launchedAt).getTime()
    ),
  };
}

/**
 * Get breakdown for all wallets with aggregated P&L
 */
export async function getAllWalletsBreakdown(): Promise<Array<{
  walletId: string;
  walletAddress: string;
  walletLabel: string;
  walletType: string;
  totalSOLSpent: number;
  totalSOLReceived: number;
  totalRealizedPnL: number;
  totalUnrealizedPnL: number;
  totalPnL: number;
  launchesCount: number;
  bestLaunchPnL: number;
  worstLaunchPnL: number;
}>> {
  // Get all wallets
  const wallets = await getWallets();

  // Get all snapshots (latest per launch-wallet pair)
  const { data: allSnapshots, error } = await supabaseAdmin
    .from("pnl_snapshots")
    .select("*")
    .order("calculated_at", { ascending: false });

  if (error) throw error;

  // Group by wallet_id and launch_id, keep latest
  const latestSnapshots = new Map<string, PnLSnapshot>();
  for (const snapshot of allSnapshots || []) {
    const key = `${snapshot.wallet_id}-${snapshot.launch_id}`;
    const existing = latestSnapshots.get(key);
    if (!existing || new Date(snapshot.calculated_at) > new Date(existing.calculated_at)) {
      latestSnapshots.set(key, snapshot);
    }
  }

  // Aggregate by wallet
  const walletAggregates = new Map<string, {
    totalSOLSpent: number;
    totalSOLReceived: number;
    totalRealizedPnL: number;
    totalUnrealizedPnL: number;
    totalPnL: number;
    launchesCount: number;
    launchPnLs: number[];
  }>();

  for (const snapshot of latestSnapshots.values()) {
    const walletId = snapshot.wallet_id;
    const existing = walletAggregates.get(walletId) || {
      totalSOLSpent: 0,
      totalSOLReceived: 0,
      totalRealizedPnL: 0,
      totalUnrealizedPnL: 0,
      totalPnL: 0,
      launchesCount: 0,
      launchPnLs: [],
    };

    const solSpent = parseFloat(snapshot.total_sol_spent?.toString() || "0");
    const solReceived = parseFloat(snapshot.total_sol_received?.toString() || "0");
    const realizedPnL = parseFloat(snapshot.realized_pnl?.toString() || "0");
    const unrealizedPnL = parseFloat(snapshot.unrealized_pnl?.toString() || "0");
    const totalPnL = parseFloat(snapshot.total_pnl?.toString() || "0");

    existing.totalSOLSpent += solSpent;
    existing.totalSOLReceived += solReceived;
    existing.totalRealizedPnL += realizedPnL;
    existing.totalUnrealizedPnL += unrealizedPnL;
    existing.totalPnL += totalPnL;
    existing.launchesCount += 1;
    existing.launchPnLs.push(totalPnL);

    walletAggregates.set(walletId, existing);
  }

  // Build result array
  return wallets.map(wallet => {
    const aggregate = walletAggregates.get(wallet.id) || {
      totalSOLSpent: 0,
      totalSOLReceived: 0,
      totalRealizedPnL: 0,
      totalUnrealizedPnL: 0,
      totalPnL: 0,
      launchesCount: 0,
      launchPnLs: [],
    };

    const bestLaunchPnL = aggregate.launchPnLs.length > 0
      ? Math.max(...aggregate.launchPnLs)
      : 0;
    const worstLaunchPnL = aggregate.launchPnLs.length > 0
      ? Math.min(...aggregate.launchPnLs)
      : 0;

    return {
      walletId: wallet.id,
      walletAddress: wallet.address,
      walletLabel: wallet.label,
      walletType: wallet.type,
      totalSOLSpent: aggregate.totalSOLSpent,
      totalSOLReceived: aggregate.totalSOLReceived,
      totalRealizedPnL: aggregate.totalRealizedPnL,
      totalUnrealizedPnL: aggregate.totalUnrealizedPnL,
      totalPnL: aggregate.totalPnL,
      launchesCount: aggregate.launchesCount,
      bestLaunchPnL,
      worstLaunchPnL,
    };
  });
}
