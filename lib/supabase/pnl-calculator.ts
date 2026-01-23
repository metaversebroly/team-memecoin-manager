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
  skipIfRecent: boolean = true
): Promise<void> {
  try {
    // Check if recent snapshot exists (within 5 minutes)
    if (skipIfRecent) {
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
    const walletPnL = await calculateWalletPnL(
      wallet,
      tokenContract,
      tokenPriceUSD,
      solPriceUSD
    );

    // Save to database
    const snapshot: PnLSnapshotInsert = {
      launch_id: launchId,
      wallet_id: walletId,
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

    if (error) throw error;
  } catch (error) {
    console.error(
      `Error calculating P&L for launch ${launchId}, wallet ${walletId}:`,
      error
    );
    throw error;
  }
}

/**
 * Calculate and save P&L for all active launches
 * Called by cron job
 */
export async function calculateAllLaunchesPnL(): Promise<{
  success: number;
  errors: number;
}> {
  try {
    // Get all active launches
    const launches = await getLaunches();
    const activeLaunches = launches.filter((l) => l.status === "active");

    if (activeLaunches.length === 0) {
      console.log("No active launches to calculate P&L for");
      return { success: 0, errors: 0 };
    }

    console.log(`Calculating P&L for ${activeLaunches.length} active launches`);

    let successCount = 0;
    let errorCount = 0;

    // Batch fetch token prices for all launches (optimization)
    const uniqueTokenContracts = [...new Set(activeLaunches.map(l => l.token_contract))];
    console.log(`📊 Fetching prices for ${uniqueTokenContracts.length} unique tokens...`);
    
    // Pre-fetch token prices (will use cache)
    const tokenPricePromises = uniqueTokenContracts.map(contract => 
      getTokenPrice(contract).catch(() => 0)
    );
    await Promise.all(tokenPricePromises);

    // Process each launch
    for (const launch of activeLaunches) {
      try {
        // Get wallets for this launch
        const wallets = await getLaunchWallets(launch.id);

        if (wallets.length === 0) {
          console.log(`No wallets found for launch ${launch.id}`);
          continue;
        }

        // Calculate P&L for each wallet (parallel processing)
        const walletPromises = wallets.map((wallet) =>
          calculateAndSaveWalletPnL(
            launch.id,
            wallet.id,
            wallet.address,
            launch.token_contract,
            true // Skip if recent snapshot exists
          ).catch((error) => {
            console.error(
              `Error calculating P&L for wallet ${wallet.id}:`,
              error
            );
            errorCount++;
          })
        );

        await Promise.all(walletPromises);
        successCount += wallets.length;
      } catch (error) {
        console.error(`Error processing launch ${launch.id}:`, error);
        errorCount++;
      }
    }

    console.log(
      `P&L calculation complete: ${successCount} successful, ${errorCount} errors`
    );

    return { success: successCount, errors: errorCount };
  } catch (error) {
    console.error("Error in calculateAllLaunchesPnL:", error);
    throw error;
  }
}
