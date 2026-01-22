import { heliusParser } from "../helius/transactions";
import { heliusClient } from "../helius/api";
import { getTokenPrice, getSolPrice } from "../pricing/dexscreener";
import type { WalletPnL, LaunchPnL, Launch, Wallet } from "@/types";

/**
 * Calculate P&L for single wallet + token based on transaction history
 */
export async function calculateWalletPnL(
  wallet: Wallet,
  tokenMint: string,
  tokenPriceUSD: number,
  solPriceUSD: number
): Promise<WalletPnL> {
  console.log(`💰 Calculating P&L for wallet: ${wallet.label}`);

  try {
    // 1. Get all swap transactions
    const swaps = await heliusParser.getAllSwaps(wallet.address, tokenMint);

    // 2. Calculate totals from transaction history
    let totalSOLSpent = 0;
    let totalSOLReceived = 0;
    let buyCount = 0;
    let sellCount = 0;

    for (const swap of swaps) {
      console.log(`📝 Swap: ${swap.type} | SOL: ${swap.solAmount.toFixed(4)} | Tokens: ${swap.tokenAmount}`);
      if (swap.type === 'buy') {
        totalSOLSpent += swap.solAmount;
        buyCount++;
      } else {
        totalSOLReceived += swap.solAmount;
        sellCount++;
      }
    }
    
    console.log(`💵 Totals: Spent=${totalSOLSpent.toFixed(4)} SOL | Received=${totalSOLReceived.toFixed(4)} SOL`);

    // 3. Get current holdings
    const { amount: currentTokenAmount } = await heliusClient.getWalletTokenValue(
      wallet.address,
      tokenMint
    );

    // 4. Calculate current value in SOL (handle price = 0 or invalid)
    let tokenPriceInSOL = 0;
    let currentTokenValueSOL = 0;
    
    if (tokenPriceUSD > 0 && solPriceUSD > 0) {
      tokenPriceInSOL = tokenPriceUSD / solPriceUSD;
      currentTokenValueSOL = currentTokenAmount * tokenPriceInSOL;
    } else {
      console.warn(`⚠️ Price unavailable (Token: $${tokenPriceUSD}, SOL: $${solPriceUSD})`);
    }

    // 5. Calculate P&L (prevent NaN)
    const realizedPnL = totalSOLReceived - totalSOLSpent;
    const unrealizedPnL = currentTokenValueSOL;
    const totalPnL = realizedPnL + unrealizedPnL;
    
    console.log(`📊 P&L Calc: Realized=${realizedPnL.toFixed(4)} SOL | Unrealized=${unrealizedPnL.toFixed(4)} SOL | Total=${totalPnL.toFixed(4)} SOL`);
    
    const totalPnLPercentage = totalSOLSpent > 0 
      ? (totalPnL / totalSOLSpent) * 100 
      : 0;
    
    const roiMultiple = totalSOLSpent > 0
      ? (totalSOLReceived + currentTokenValueSOL) / totalSOLSpent
      : 0;
    
    // Ensure no NaN values
    const safeValues = {
      totalPnL: isNaN(totalPnL) ? 0 : totalPnL,
      totalPnLPercentage: isNaN(totalPnLPercentage) ? 0 : totalPnLPercentage,
      roiMultiple: isNaN(roiMultiple) ? 0 : roiMultiple,
      currentTokenValueSOL: isNaN(currentTokenValueSOL) ? 0 : currentTokenValueSOL
    };

    return {
      walletId: wallet.id,
      walletAddress: wallet.address,
      tokenContract: tokenMint,
      totalSOLSpent,
      totalSOLReceived,
      buyTransactionCount: buyCount,
      sellTransactionCount: sellCount,
      currentTokenAmount,
      currentTokenValueSOL: safeValues.currentTokenValueSOL,
      realizedPnL,
      unrealizedPnL,
      totalPnL: safeValues.totalPnL,
      totalPnLPercentage: safeValues.totalPnLPercentage,
      roiMultiple: safeValues.roiMultiple
    };
  } catch (error) {
    console.error(`❌ Error calculating P&L for wallet ${wallet.label}:`, error);
    
    // Return zero values on error
    return {
      walletId: wallet.id,
      walletAddress: wallet.address,
      tokenContract: tokenMint,
      totalSOLSpent: 0,
      totalSOLReceived: 0,
      buyTransactionCount: 0,
      sellTransactionCount: 0,
      currentTokenAmount: 0,
      currentTokenValueSOL: 0,
      realizedPnL: 0,
      unrealizedPnL: 0,
      totalPnL: 0,
      totalPnLPercentage: 0,
      roiMultiple: 0
    };
  }
}

/**
 * Calculate P&L for entire launch (all wallets)
 */
export async function calculateLaunchPnL(
  launch: Launch,
  walletsMap: Map<string, Wallet>
): Promise<LaunchPnL> {
  console.log(`🚀 Calculating P&L for launch: ${launch.tokenTicker || launch.tokenName || launch.tokenContract.slice(0, 8)}`);

  try {
    // 1. Get token price and SOL price
    const [tokenPriceUSD, solPriceUSD] = await Promise.all([
      getTokenPrice(launch.tokenContract),
      getSolPrice()
    ]);

    console.log(`📊 Token price: $${tokenPriceUSD.toFixed(6)} | SOL price: $${solPriceUSD.toFixed(2)}`);

    // 2. Calculate P&L for each wallet in parallel
    const walletPnLPromises = launch.walletIds.map(async (walletId) => {
      const wallet = walletsMap.get(walletId);
      if (!wallet) {
        console.warn(`⚠️ Wallet ${walletId} not found in map`);
        return null;
      }
      
      return calculateWalletPnL(wallet, launch.tokenContract, tokenPriceUSD, solPriceUSD);
    });

    const walletPnLs = (await Promise.all(walletPnLPromises))
      .filter((pnl): pnl is WalletPnL => pnl !== null);

    // 3. Aggregate totals
    const totals = walletPnLs.reduce(
      (acc, pnl) => ({
        totalSOLSpent: acc.totalSOLSpent + pnl.totalSOLSpent,
        totalSOLReceived: acc.totalSOLReceived + pnl.totalSOLReceived,
        totalCurrentValueSOL: acc.totalCurrentValueSOL + pnl.currentTokenValueSOL,
        totalRealizedPnL: acc.totalRealizedPnL + pnl.realizedPnL,
        totalUnrealizedPnL: acc.totalUnrealizedPnL + pnl.unrealizedPnL,
        totalPnL: acc.totalPnL + pnl.totalPnL
      }),
      {
        totalSOLSpent: 0,
        totalSOLReceived: 0,
        totalCurrentValueSOL: 0,
        totalRealizedPnL: 0,
        totalUnrealizedPnL: 0,
        totalPnL: 0
      }
    );

    console.log(`📊 Aggregated Totals: Spent=${totals.totalSOLSpent.toFixed(4)} SOL | Received=${totals.totalSOLReceived.toFixed(4)} SOL | CurrentValue=${totals.totalCurrentValueSOL.toFixed(4)} SOL`);
    
    const totalPnLPercentage = totals.totalSOLSpent > 0
      ? (totals.totalPnL / totals.totalSOLSpent) * 100
      : 0;

    const roiMultiple = totals.totalSOLSpent > 0
      ? (totals.totalSOLReceived + totals.totalCurrentValueSOL) / totals.totalSOLSpent
      : 0;
    
    // Ensure no NaN values
    const safeTotalPnLPercentage = isNaN(totalPnLPercentage) ? 0 : totalPnLPercentage;
    const safeRoiMultiple = isNaN(roiMultiple) ? 0 : roiMultiple;

    console.log(`✅ Launch P&L: ${totals.totalPnL >= 0 ? '+' : ''}${totals.totalPnL.toFixed(4)} SOL (${safeTotalPnLPercentage.toFixed(2)}% | ${safeRoiMultiple.toFixed(2)}x)`);

    return {
      launchId: launch.id,
      tokenContract: launch.tokenContract,
      ...totals,
      totalPnLPercentage: safeTotalPnLPercentage,
      roiMultiple: safeRoiMultiple,
      walletPnLs,
      calculatedAt: new Date()
    };
  } catch (error) {
    console.error(`❌ Error calculating launch P&L:`, error);
    
    // Return zero values on error
    return {
      launchId: launch.id,
      tokenContract: launch.tokenContract,
      totalSOLSpent: 0,
      totalSOLReceived: 0,
      totalCurrentValueSOL: 0,
      totalRealizedPnL: 0,
      totalUnrealizedPnL: 0,
      totalPnL: 0,
      totalPnLPercentage: 0,
      roiMultiple: 0,
      walletPnLs: [],
      calculatedAt: new Date()
    };
  }
}

/**
 * Calculate global P&L across all launches
 */
export async function calculateGlobalPnL(
  launches: Launch[],
  walletsMap: Map<string, Wallet>
): Promise<{
  totalSOLSpent: number;
  totalSOLReceived: number;
  totalCurrentValueSOL: number;
  totalPnL: number;
  totalPnLPercentage: number;
  roiMultiple: number;
}> {
  const activeLaunches = launches.filter(l => l.status === 'active');

  if (activeLaunches.length === 0) {
    return {
      totalSOLSpent: 0,
      totalSOLReceived: 0,
      totalCurrentValueSOL: 0,
      totalPnL: 0,
      totalPnLPercentage: 0,
      roiMultiple: 0
    };
  }

  // Calculate P&L for all active launches
  const launchPnLs = await Promise.all(
    activeLaunches.map(launch => calculateLaunchPnL(launch, walletsMap))
  );

  // Aggregate totals
  const totals = launchPnLs.reduce(
    (acc, pnl) => ({
      totalSOLSpent: acc.totalSOLSpent + pnl.totalSOLSpent,
      totalSOLReceived: acc.totalSOLReceived + pnl.totalSOLReceived,
      totalCurrentValueSOL: acc.totalCurrentValueSOL + pnl.totalCurrentValueSOL,
      totalPnL: acc.totalPnL + pnl.totalPnL
    }),
    {
      totalSOLSpent: 0,
      totalSOLReceived: 0,
      totalCurrentValueSOL: 0,
      totalPnL: 0
    }
  );

  const totalPnLPercentage = totals.totalSOLSpent > 0
    ? (totals.totalPnL / totals.totalSOLSpent) * 100
    : 0;

  const roiMultiple = totals.totalSOLSpent > 0
    ? (totals.totalSOLReceived + totals.totalCurrentValueSOL) / totals.totalSOLSpent
    : 0;
  
  // Ensure no NaN values in global P&L
  return {
    ...totals,
    totalPnLPercentage: isNaN(totalPnLPercentage) ? 0 : totalPnLPercentage,
    roiMultiple: isNaN(roiMultiple) ? 0 : roiMultiple
  };
}
