import { NextRequest, NextResponse } from "next/server";
import { heliusClient } from "@/lib/helius/api";
import { getTokenPrice, getSolPrice } from "@/lib/pricing/dexscreener";

export const dynamic = 'force-dynamic';

/**
 * GET /api/debug/wallet-balance - Debug endpoint to check wallet token balance
 * Query params: walletAddress, tokenMint
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get("walletAddress");
    const tokenMint = searchParams.get("tokenMint");
    
    if (!walletAddress || !tokenMint) {
      return NextResponse.json(
        { error: "walletAddress and tokenMint are required" },
        { status: 400 }
      );
    }
    
    console.log(`🔍 [Debug] Checking balance for wallet ${walletAddress} and token ${tokenMint}`);
    
    // Get token balance (will try RPC method first, then fallback)
    const balanceResult = await heliusClient.getWalletTokenValue(walletAddress, tokenMint);
    
    console.log(`📊 [Debug] Balance result:`, balanceResult);
    
    // Get prices
    const [tokenPriceUSD, solPriceUSD] = await Promise.all([
      getTokenPrice(tokenMint),
      getSolPrice()
    ]);
    
    const tokenPriceInSOL = tokenPriceUSD > 0 && solPriceUSD > 0 ? tokenPriceUSD / solPriceUSD : 0;
    const currentTokenValueSOL = balanceResult.amount * tokenPriceInSOL;
    
    return NextResponse.json({
      walletAddress,
      tokenMint,
      balance: {
        amount: balanceResult.amount,
        rawAmount: balanceResult.rawAmount,
      },
      prices: {
        tokenPriceUSD,
        solPriceUSD,
        tokenPriceInSOL,
      },
      currentValueSOL: currentTokenValueSOL,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Error in debug endpoint:", error);
    return NextResponse.json(
      { error: error.message || "Failed to check balance" },
      { status: 500 }
    );
  }
}
