import { moralisParser } from "../moralis/transactions";
import { heliusClient } from "../helius/api"; // Keep for wallet balances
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
  console.log(`💰 Calculating P&L for wallet: ${wallet.label} (${wallet.address})`);
  console.log(`💰 Token mint: ${tokenMint}`);

  try {
    // 1. Get all swap transactions (using Moralis API)
    console.log(`🔍 Fetching swaps for wallet ${wallet.address} and token ${tokenMint}...`);
    const swaps = await moralisParser.getAllSwaps(wallet.address, tokenMint);
    console.log(`📊 Found ${swaps.length} swaps total`);

    if (swaps.length === 0) {
      console.warn(`⚠️ NO SWAPS FOUND for wallet ${wallet.address} and token ${tokenMint}`);
      console.warn(`⚠️ This could mean:`);
      console.warn(`   - Wallet never traded this token`);
      console.warn(`   - Token mint address is incorrect`);
      console.warn(`   - Moralis API didn't find the transactions (data only available from Sept 2024)`);
      console.warn(`   - Wallet address format mismatch (check case sensitivity)`);
      
      // Try to fetch swaps without filtering to see if API returns anything
      try {
        const testResponse = await fetch(
          `https://solana-gateway.moralis.io/token/mainnet/${tokenMint}/swaps?limit=10`,
          {
            headers: {
              'X-API-Key': process.env.NEXT_PUBLIC_MORALIS_API_KEY || '',
            },
          }
        );
        
        if (testResponse.ok) {
          const testData = await testResponse.json();
          console.log(`🔍 [Debug] Moralis API returned ${testData.result?.length || 0} swaps for token (first 10)`);
          if (testData.result && testData.result.length > 0) {
            const sampleWallets = testData.result.slice(0, 3).map((s: any) => s.walletAddress);
            console.log(`🔍 [Debug] Sample wallet addresses from API:`, sampleWallets);
            console.log(`🔍 [Debug] Looking for wallet: ${wallet.address}`);
            const matches = testData.result.filter((s: any) => 
              s.walletAddress.toLowerCase() === wallet.address.toLowerCase()
            );
            console.log(`🔍 [Debug] Direct matches found: ${matches.length}`);
          }
        }
      } catch (testError) {
        console.warn(`⚠️ Could not test Moralis API:`, testError);
      }
    }

    // 2. Calculate totals from transaction history
    let totalSOLSpent = 0;
    let totalSOLReceived = 0;
    let totalTokensBought = 0; // Total tokens purchased
    let totalTokensSold = 0; // Total tokens sold
    let buyCount = 0;
    let sellCount = 0;

    for (const swap of swaps) {
      console.log(`📝 Swap ${swaps.indexOf(swap) + 1}/${swaps.length}: ${swap.type} | SOL: ${swap.solAmount.toFixed(4)} | Tokens: ${swap.tokenAmount} | Timestamp: ${new Date(swap.timestamp * 1000).toISOString()}`);
      if (swap.type === 'buy') {
        totalSOLSpent += swap.solAmount;
        totalTokensBought += swap.tokenAmount; // Track total tokens purchased
        buyCount++;
      } else {
        totalSOLReceived += swap.solAmount;
        totalTokensSold += swap.tokenAmount; // Track total tokens sold
        sellCount++;
      }
    }
    
    console.log(`💵 Totals: Spent=${totalSOLSpent.toFixed(4)} SOL | Received=${totalSOLReceived.toFixed(4)} SOL | TokensBought=${totalTokensBought.toFixed(4)} | TokensSold=${totalTokensSold.toFixed(4)} | Buys=${buyCount} | Sells=${sellCount}`);
    
    if (swaps.length > 0 && totalSOLSpent === 0 && totalSOLReceived === 0) {
      console.error(`❌ ERROR: Found ${swaps.length} swaps but totals are 0! This indicates a parsing problem.`);
      console.error(`   First swap details:`, swaps[0]);
    }
    
    if (totalSOLSpent === 0 && totalSOLReceived === 0) {
      console.warn(`⚠️ WARNING: Both spent and received are 0! No transactions found or parsed correctly.`);
    }

    // 3. Get current holdings
    console.log(`🔍 Fetching current token balance for wallet ${wallet.address.slice(0, 8)}... on token ${tokenMint.slice(0, 8)}...`);
    let currentTokenAmount = 0;
    try {
      const balanceResult = await heliusClient.getWalletTokenValue(
        wallet.address,
        tokenMint
      );
      currentTokenAmount = balanceResult.amount;
      console.log(`💰 Current token balance: ${currentTokenAmount.toFixed(4)} tokens (raw: ${balanceResult.rawAmount})`);
      
      if (currentTokenAmount === 0) {
        console.warn(`⚠️ WARNING: Helius returned 0 tokens. This could mean:`);
        console.warn(`   - Wallet doesn't hold this token`);
        console.warn(`   - Token mint address is incorrect`);
        console.warn(`   - Helius API issue`);
        console.warn(`   - Token balance is actually 0`);
      }
    } catch (error) {
      console.error(`❌ Error fetching token balance from Helius:`, error);
      console.warn(`⚠️ Will continue with currentTokenAmount = 0`);
      currentTokenAmount = 0;
    }

    // 4. Calculate current value in SOL (handle price = 0 or invalid)
    let tokenPriceInSOL = 0;
    let currentTokenValueSOL = 0;
    let priceAvailable = false;
    
    console.log(`💵 Price check: tokenPriceUSD=$${tokenPriceUSD.toFixed(8)}, solPriceUSD=$${solPriceUSD.toFixed(2)}`);
    
    if (tokenPriceUSD > 0 && solPriceUSD > 0) {
      tokenPriceInSOL = tokenPriceUSD / solPriceUSD;
      currentTokenValueSOL = currentTokenAmount * tokenPriceInSOL;
      priceAvailable = true;
      console.log(`💵 Token price in SOL: ${tokenPriceInSOL.toFixed(10)} SOL/token`);
      console.log(`💵 Current token value: ${currentTokenValueSOL.toFixed(4)} SOL`);
    } else {
      console.warn(`⚠️ Price unavailable (Token: $${tokenPriceUSD}, SOL: $${solPriceUSD})`);
      console.warn(`⚠️ Will calculate unrealized P&L based on cost basis only (negative if tokens held)`);
    }

    // 5. Calculate P&L (prevent NaN)
    const realizedPnL = totalSOLReceived - totalSOLSpent;
    
    // Calculate unrealized P&L correctly:
    // unrealizedPnL = currentTokenValueSOL - costOfHeldTokens
    // costOfHeldTokens = currentTokenAmount * averageCostPerToken
    // averageCostPerToken = totalSOLSpent / totalTokensBought
    let unrealizedPnL = 0;
    
    console.log(`📊 Unrealized P&L calculation inputs:`);
    console.log(`   - currentTokenAmount: ${currentTokenAmount.toFixed(4)}`);
    console.log(`   - totalTokensBought: ${totalTokensBought.toFixed(4)}`);
    console.log(`   - totalTokensSold: ${totalTokensSold.toFixed(4)}`);
    console.log(`   - totalSOLSpent: ${totalSOLSpent.toFixed(4)}`);
    console.log(`   - currentTokenValueSOL: ${currentTokenValueSOL.toFixed(4)}`);
    console.log(`   - priceAvailable: ${priceAvailable}`);
    
    if (currentTokenAmount > 0) {
      if (totalTokensBought > 0) {
        // Calculate average cost per token from purchases
        const averageCostPerToken = totalSOLSpent / totalTokensBought;
        // Cost of tokens currently held = tokens held * average cost
        const costOfHeldTokens = currentTokenAmount * averageCostPerToken;
        
        if (priceAvailable) {
          // Normal case: price available, calculate unrealized P&L
          unrealizedPnL = currentTokenValueSOL - costOfHeldTokens;
        } else {
          // Price unavailable: unrealized P&L = negative cost (treat as full loss until price is available)
          unrealizedPnL = -costOfHeldTokens;
          console.warn(`⚠️ Price unavailable - unrealized P&L set to negative cost: -${costOfHeldTokens.toFixed(4)} SOL`);
        }
        
        console.log(`📊 Unrealized calc:`);
        console.log(`   - averageCostPerToken: ${averageCostPerToken.toFixed(10)} SOL/token`);
        console.log(`   - costOfHeldTokens: ${costOfHeldTokens.toFixed(4)} SOL`);
        console.log(`   - currentTokenValueSOL: ${currentTokenValueSOL.toFixed(4)} SOL`);
        console.log(`   - unrealizedPnL: ${unrealizedPnL.toFixed(4)} SOL`);
      } else {
        // Tokens held but no buy swaps found (could be airdrop or transfer)
        if (priceAvailable) {
          unrealizedPnL = currentTokenValueSOL; // Treat as free tokens
        } else {
          unrealizedPnL = 0; // Can't value free tokens without price
        }
        console.warn(`⚠️ Tokens held (${currentTokenAmount.toFixed(4)}) but no buy swaps found. Unrealized P&L = ${unrealizedPnL.toFixed(4)} SOL (gift/airdrop).`);
      }
    } else {
      console.log(`📊 No tokens held, unrealized P&L = 0`);
    }
    
    const totalPnL = realizedPnL + unrealizedPnL;
    
    console.log(`📊 Final P&L Calc:`);
    console.log(`   - Realized: ${realizedPnL.toFixed(4)} SOL`);
    console.log(`   - Unrealized: ${unrealizedPnL.toFixed(4)} SOL`);
    console.log(`   - Total: ${totalPnL.toFixed(4)} SOL`);
    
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
