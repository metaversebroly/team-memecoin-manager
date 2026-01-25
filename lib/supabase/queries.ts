// Helper functions for common Supabase queries
import { supabaseAdmin } from "./server";
import type { Database } from "./types";

type TeamMember = Database["public"]["Tables"]["team_capital"]["Row"];
type Wallet = Database["public"]["Tables"]["wallets"]["Row"];
type Launch = Database["public"]["Tables"]["launches"]["Row"];
type PnLSnapshot = Database["public"]["Tables"]["pnl_snapshots"]["Row"];
type TeamStats = Database["public"]["Tables"]["team_stats"]["Row"];

/**
 * Get all active (non-deleted) team capital contributions for a team
 */
export async function getTeamMembers(teamId?: string): Promise<TeamMember[]> {
  let query = supabaseAdmin
    .from("team_capital")
    .select("*")
    .is("deleted_at", null);

  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { data, error } = await query.order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Get all active (non-deleted) wallets for a team
 */
export async function getWallets(teamId?: string): Promise<Wallet[]> {
  let query = supabaseAdmin
    .from("wallets")
    .select("*")
    .is("deleted_at", null);

  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { data, error } = await query.order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Get all active (non-deleted) launches for a team
 */
export async function getLaunches(teamId?: string): Promise<Launch[]> {
  let query = supabaseAdmin
    .from("launches")
    .select("*")
    .is("deleted_at", null);

  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { data, error } = await query.order("launched_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get wallets for a specific launch (only active wallets)
 */
export async function getLaunchWallets(launchId: string): Promise<Wallet[]> {
  const { data, error } = await supabaseAdmin
    .from("launch_wallets")
    .select("wallets(*)")
    .eq("launch_id", launchId);

  if (error) throw error;
  
  // Filter out deleted wallets
  return (data || [])
    .map((item: any) => item.wallets)
    .filter((wallet: Wallet | null) => wallet && !wallet.deleted_at);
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
    if (error.code === "PGRST116") return null; // No snapshot found
    throw error;
  }
  return data;
}

/**
 * Get all P&L snapshots for a launch
 * Optionally filter by team_id
 */
export async function getLaunchPnLSnapshots(launchId: string, teamId?: string): Promise<PnLSnapshot[]> {
  // Get the latest snapshot per wallet for this launch
  let query = supabaseAdmin
    .from("pnl_snapshots")
    .select("*")
    .eq("launch_id", launchId);
  
  if (teamId) {
    query = query.eq("team_id", teamId);
  }
  
  const { data, error } = await query.order("calculated_at", { ascending: false });

  if (error) throw error;
  
  console.log(`📊 getLaunchPnLSnapshots: Found ${data?.length || 0} snapshots for launch ${launchId}${teamId ? ` (team: ${teamId})` : ''}`);

  // Group by wallet_id and get the latest for each
  const latestByWallet = new Map<string, PnLSnapshot>();
  (data || []).forEach((snapshot) => {
    const existing = latestByWallet.get(snapshot.wallet_id);
    if (!existing || new Date(snapshot.calculated_at) > new Date(existing.calculated_at)) {
      latestByWallet.set(snapshot.wallet_id, snapshot);
    }
  });

  const result = Array.from(latestByWallet.values());
  console.log(`📊 getLaunchPnLSnapshots: Returning ${result.length} unique wallets`);
  
  // Log snapshot values for debugging
  if (result.length > 0) {
    console.log(`📊 Snapshot values for launch ${launchId}:`, result.map(s => ({
      wallet_id: s.wallet_id,
      total_pnl: s.total_pnl,
      realized_pnl: s.realized_pnl,
      unrealized_pnl: s.unrealized_pnl,
      total_sol_spent: s.total_sol_spent,
      total_sol_received: s.total_sol_received,
      buy_count: s.buy_transaction_count,
      sell_count: s.sell_transaction_count,
      calculated_at: s.calculated_at
    })));
  }
  
  return result;
}

/**
 * Get wallet P&L snapshots for a specific wallet
 */
export async function getWalletPnLSnapshots(walletId: string): Promise<PnLSnapshot[]> {
  const { data, error } = await supabaseAdmin
    .from("pnl_snapshots")
    .select("*")
    .eq("wallet_id", walletId)
    .order("calculated_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get aggregated P&L for a wallet across all launches
 * Only uses the LATEST snapshot per launch_id + wallet_id combination
 */
export async function getWalletAggregatedPnL(walletId: string): Promise<{
  totalSOLSpent: number;
  totalSOLReceived: number;
  totalCurrentValueSOL: number;
  totalRealizedPnL: number;
  totalUnrealizedPnL: number;
  totalPnL: number;
}> {
  const snapshots = await getWalletPnLSnapshots(walletId);

  // Group by launch_id and keep only the latest snapshot for each launch
  const latestByLaunch = new Map<string, PnLSnapshot>();
  for (const snapshot of snapshots) {
    const existing = latestByLaunch.get(snapshot.launch_id);
    if (!existing || new Date(snapshot.calculated_at) > new Date(existing.calculated_at)) {
      latestByLaunch.set(snapshot.launch_id, snapshot);
    }
  }

  // Aggregate only the latest snapshots
  return Array.from(latestByLaunch.values()).reduce(
    (acc, snapshot) => ({
      totalSOLSpent: acc.totalSOLSpent + Number(snapshot.total_sol_spent),
      totalSOLReceived: acc.totalSOLReceived + Number(snapshot.total_sol_received),
      totalCurrentValueSOL: acc.totalCurrentValueSOL + Number(snapshot.current_token_value_sol),
      totalRealizedPnL: acc.totalRealizedPnL + Number(snapshot.realized_pnl),
      totalUnrealizedPnL: acc.totalUnrealizedPnL + Number(snapshot.unrealized_pnl),
      totalPnL: acc.totalPnL + Number(snapshot.total_pnl),
    }),
    {
      totalSOLSpent: 0,
      totalSOLReceived: 0,
      totalCurrentValueSOL: 0,
      totalRealizedPnL: 0,
      totalUnrealizedPnL: 0,
      totalPnL: 0,
    }
  );
}

/**
 * Get all wallets breakdown with aggregated P&L
 */
export async function getAllWalletsBreakdown(teamId?: string): Promise<
  Array<{
    wallet: Wallet;
    aggregatedPnL: {
      totalSOLSpent: number;
      totalSOLReceived: number;
      totalCurrentValueSOL: number;
      totalRealizedPnL: number;
      totalUnrealizedPnL: number;
      totalPnL: number;
    };
  }>
> {
  const wallets = await getWallets(teamId);
  
  return Promise.all(
    wallets.map(async (wallet) => {
      const aggregatedPnL = await getWalletAggregatedPnL(wallet.id);
      return { wallet, aggregatedPnL };
    })
  );
}

/**
 * Get team stats for a specific team
 */
export async function getTeamStats(teamId?: string): Promise<TeamStats | null> {
  let query = supabaseAdmin
    .from("team_stats")
    .select("*")
    .limit(1);

  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { data, error } = await query.single();

  if (error) {
    if (error.code === "PGRST116") return null; // No stats found
    throw error;
  }
  return data;
}
