// Server-side P&L calculator that saves to Supabase
import { supabaseAdmin } from "./server";
import { getLaunches, getLaunchWallets } from "./queries";
import { calculateWalletPnL } from "@/lib/calculations/transaction-pnl";
import { getTokenPrice, getSolPrice } from "@/lib/pricing/dexscreener";
import type { Database } from "./types";
import type { Wallet } from "@/types";

type PnLSnapshotInsert = Database["public"]["Tables"]["pnl_snapshots"]["Insert"];

/**
 * Calculate and save P&L snapshot for a single launch-wallet pair
 * Skips recalculation if a recent snapshot exists (within 5 minutes)
 */
export async function calculateAndSaveWalletPnL(
  launchId: string,
  walletId: string,
  walletAddress: string,
  tokenContract: string,
  teamId: string,
  skipIfRecent: boolean = true
): Promise<void> {
  try {
    // Check if recent snapshot exists (within 5 minutes)
    // TEMPORARY: Disabled skipIfRecent to force recalculation for debugging
    if (false && skipIfRecent) {
      const { getLatestPnLSnapshot } = await import("./queries");
      const latestSnapshot = await getLatestPnLSnapshot(launchId, walletId);
      
      if (latestSnapshot) {
        const snapshotAge = Date.now() - new Date(latestSnapshot.calculated_at).getTime();
        const FIVE_MINUTES = 5 * 60 * 1000;
        
        if (snapshotAge < FIVE_MINUTES) {
          console.log(`⏭️ Skipping P&L calculation for launch ${launchId}, wallet ${walletId} (recent snapshot exists)`);
          return; // Skip recalculation
        }
      }
    }

    // Get prices (will use cache if available)
    const [tokenPriceUSD, solPriceUSD] = await Promise.all([
      getTokenPrice(tokenContract),
      getSolPrice(),
    ]);

    // Get wallet object
    const wallet: Wallet = {
      id: walletId,
      address: walletAddress,
      label: "", // Not needed for calculation
      type: "bundle", // Not needed for calculation
    };

    // Calculate P&L
    console.log(`💰 Calculating P&L for wallet ${walletAddress} on token ${tokenContract}`);
    const walletPnL = await calculateWalletPnL(
      wallet,
      tokenContract,
      tokenPriceUSD,
      solPriceUSD
    );
    
    console.log(`📊 P&L results for wallet ${walletAddress}:`, {
      totalSOLSpent: walletPnL.totalSOLSpent,
      totalSOLReceived: walletPnL.totalSOLReceived,
      realizedPnL: walletPnL.realizedPnL,
      unrealizedPnL: walletPnL.unrealizedPnL,
      totalPnL: walletPnL.totalPnL,
      currentTokenAmount: walletPnL.currentTokenAmount,
      currentTokenValueSOL: walletPnL.currentTokenValueSOL,
      buyCount: walletPnL.buyTransactionCount,
      sellCount: walletPnL.sellTransactionCount,
    });
    
    if (walletPnL.unrealizedPnL === 0 && walletPnL.currentTokenAmount > 0) {
      console.warn(`⚠️ WARNING: unrealizedPnL is 0 but currentTokenAmount is ${walletPnL.currentTokenAmount.toFixed(4)}`);
      console.warn(`   This suggests the calculation didn't work correctly.`);
      console.warn(`   Check the logs above for details.`);
    }

    // Save to database with team_id
    const snapshot: PnLSnapshotInsert = {
      launch_id: launchId,
      wallet_id: walletId,
      team_id: teamId,
      total_sol_spent: walletPnL.totalSOLSpent,
      total_sol_received: walletPnL.totalSOLReceived,
      buy_transaction_count: walletPnL.buyTransactionCount,
      sell_transaction_count: walletPnL.sellTransactionCount,
      current_token_amount: walletPnL.currentTokenAmount,
      current_token_value_sol: walletPnL.currentTokenValueSOL,
      realized_pnl: walletPnL.realizedPnL,
      unrealized_pnl: walletPnL.unrealizedPnL,
      total_pnl: walletPnL.totalPnL,
      total_pnl_percentage: walletPnL.totalPnLPercentage,
      roi_multiple: walletPnL.roiMultiple,
      calculated_at: new Date().toISOString(),
    };

    const { error } = await supabaseAdmin
      .from("pnl_snapshots")
      .insert(snapshot);

    if (error) {
      console.error(`❌ Error saving P&L snapshot for launch ${launchId}, wallet ${walletId}:`, error);
      throw error;
    }

    console.log(`✅ Saved P&L snapshot for launch ${launchId}, wallet ${walletId}`);
  } catch (error) {
    console.error(`❌ Error calculating P&L for launch ${launchId}, wallet ${walletId}:`, error);
    throw error;
  }
}

/**
 * Calculate and save P&L for all wallets in a launch
 */
export async function calculateLaunchPnL(launchId: string, teamId: string): Promise<void> {
  try {
    console.log(`🚀 Calculating P&L for launch: ${launchId}`);

    // Get launch details
    const launches = await getLaunches(teamId);
    const launch = launches.find((l) => l.id === launchId);

    if (!launch) {
      throw new Error(`Launch ${launchId} not found`);
    }

    const tokenContract = launch.token_contract;
    console.log(`📊 Launch token contract: ${tokenContract}`);
    console.log(`📊 Launch details:`, {
      id: launch.id,
      token_contract: launch.token_contract,
      token_ticker: launch.token_ticker,
      token_name: launch.token_name,
      status: launch.status,
    });

    // Get wallets for this launch
    const wallets = await getLaunchWallets(launchId);
    console.log(`📊 Found ${wallets.length} wallets for launch ${launchId}:`, wallets.map(w => `${w.label} (${w.address.slice(0, 4)}...)`));

    if (wallets.length === 0) {
      console.log(`⚠️ No wallets found for launch ${launchId} - check launch_wallets table`);
      return;
    }

    // Pre-fetch token price once (will be cached)
    const tokenPriceUSD = await getTokenPrice(tokenContract);
    console.log(`📊 Token price: $${tokenPriceUSD.toFixed(6)}`);
    console.log(`📊 Found ${wallets.length} wallets for launch ${launchId}`);

    // Calculate P&L for each wallet
    await Promise.all(
      wallets.map(async (wallet) => {
        try {
          console.log(`🔄 Processing wallet ${wallet.address} for launch ${launchId}`);
          await calculateAndSaveWalletPnL(
            launchId,
            wallet.id,
            wallet.address,
            tokenContract,
            teamId,
            false // TEMPORARY: Force recalculation
          );
        } catch (error) {
          console.error(`❌ Error calculating P&L for wallet ${wallet.id}:`, error);
          // Continue with other wallets
        }
      })
    );

    console.log(`✅ Completed P&L calculation for launch ${launchId}`);
  } catch (error) {
    console.error(`❌ Error calculating launch P&L:`, error);
    throw error;
  }
}

/**
 * Calculate and save P&L for all launches
 */
export async function calculateAllLaunchesPnL(teamId: string): Promise<void> {
  try {
    console.log(`🚀 Calculating P&L for all launches (team: ${teamId})`);

    const launches = await getLaunches(teamId);
    console.log(`📊 Found ${launches.length} total launches for team ${teamId}`);
    const activeLaunches = launches.filter((l) => l.status === "active");
    console.log(`📊 Found ${activeLaunches.length} active launches`);

    if (activeLaunches.length === 0) {
      console.log(`⚠️ No active launches found`);
      return;
    }

    // Pre-fetch all unique token prices in batch
    const uniqueTokenContracts = [...new Set(activeLaunches.map((l) => l.token_contract))];
    console.log(`📊 Pre-fetching prices for ${uniqueTokenContracts.length} unique tokens...`);

    await Promise.all(
      activeLaunches.map(async (launch) => {
        try {
          await calculateLaunchPnL(launch.id, teamId);
        } catch (error) {
          console.error(`❌ Error calculating P&L for launch ${launch.id}:`, error);
          // Continue with other launches
        }
      })
    );

    console.log(`✅ Completed P&L calculation for all launches`);
  } catch (error) {
    console.error(`❌ Error calculating all launches P&L:`, error);
    throw error;
  }
}
