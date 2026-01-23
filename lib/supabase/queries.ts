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
