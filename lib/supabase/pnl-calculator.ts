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
 */
export async function calculateAndSaveWalletPnL(
  launchId: string,
  walletId: string,
  walletAddress: string,
  tokenContract: string
): Promise<void> {
  try {
    // Get prices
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

    // Process each launch
    for (const launch of activeLaunches) {
      try {
        // Get wallets for this launch
        const wallets = await getLaunchWallets(launch.id);

        if (wallets.length === 0) {
          console.log(`No wallets found for launch ${launch.id}`);
          continue;
        }

        // Calculate P&L for each wallet
        const walletPromises = wallets.map((wallet) =>
          calculateAndSaveWalletPnL(
            launch.id,
            wallet.id,
            wallet.address,
            launch.token_contract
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
