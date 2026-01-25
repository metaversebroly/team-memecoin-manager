import type { MoralisTokenSwap, MoralisSwapsResponse, ParsedSwap } from "./types";

const MORALIS_BASE_URL = "https://solana-gateway.moralis.io";

export class MoralisTransactionParser {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_MORALIS_API_KEY || "";
    
    if (!this.apiKey) {
      console.warn("⚠️ NEXT_PUBLIC_MORALIS_API_KEY not found in environment variables");
    }
  }

  /**
   * Convert ISO timestamp to Unix timestamp
   */
  private isoToUnixTimestamp(isoString: string): number {
    return Math.floor(new Date(isoString).getTime() / 1000);
  }

  /**
   * Parse Moralis swap to ParsedSwap format
   * 
   * Moralis structure:
   * - BUY: wallet sold SOL (sold.amount) and bought tokens (bought.amount)
   * - SELL: wallet sold tokens (sold.amount) and bought SOL (bought.amount)
   * 
   * quoteToken is always WSOL (So11111111111111111111111111111111111111112)
   * baseToken is our target token
   */
  private parseMoralisSwap(swap: MoralisTokenSwap, tokenMint: string): ParsedSwap | null {
    // Moralis provides baseToken (our token) and quoteToken (WSOL) directly
    // Use these to identify which token is which, more reliable than checking addresses
    const isBaseToken = (address: string) => 
      address.toLowerCase() === swap.baseToken.toLowerCase() || 
      address.toLowerCase() === tokenMint.toLowerCase();
    
    const isQuoteToken = (address: string) => 
      address.toLowerCase() === swap.quoteToken.toLowerCase();

    // More robust parsing: check both sold and bought to identify SOL and token amounts
    const soldIsSOL = isQuoteToken(swap.sold.address);
    const soldIsToken = isBaseToken(swap.sold.address);
    const boughtIsSOL = isQuoteToken(swap.bought.address);
    const boughtIsToken = isBaseToken(swap.bought.address);
    
    // Determine transaction type based on what was actually exchanged, not just Moralis classification
    // BUY = wallet sold SOL and bought tokens
    // SELL = wallet sold tokens and bought SOL
    let isBuy = false;
    let isSell = false;
    let detectionMethod = '';
    
    if (soldIsSOL && boughtIsToken) {
      // Wallet sold SOL and bought tokens = BUY
      isBuy = true;
      detectionMethod = 'token-analysis (sold SOL, bought token)';
    } else if (soldIsToken && boughtIsSOL) {
      // Wallet sold tokens and bought SOL = SELL
      isSell = true;
      detectionMethod = 'token-analysis (sold token, bought SOL)';
    } else {
      // Fallback to Moralis classification if we can't determine from tokens
      isBuy = swap.transactionType === 'buy';
      isSell = swap.transactionType === 'sell';
      detectionMethod = `moralis-classification (${swap.transactionType})`;
      
      // Warn if Moralis classification doesn't match token analysis
      if (swap.transactionType === 'buy' && !(soldIsSOL && boughtIsToken)) {
        console.warn(`⚠️ [Moralis] Moralis says BUY but tokens don't match: soldIsSOL=${soldIsSOL}, boughtIsToken=${boughtIsToken}`);
      }
      if (swap.transactionType === 'sell' && !(soldIsToken && boughtIsSOL)) {
        console.warn(`⚠️ [Moralis] Moralis says SELL but tokens don't match: soldIsToken=${soldIsToken}, boughtIsSOL=${boughtIsSOL}`);
      }
    }
    
    // If still can't determine, try to infer from Moralis classification
    if (!isBuy && !isSell) {
      if (swap.transactionType === 'buy' || swap.transactionType === 'sell') {
        isBuy = swap.transactionType === 'buy';
        isSell = swap.transactionType === 'sell';
        detectionMethod = `moralis-fallback (${swap.transactionType})`;
      } else {
        console.warn(`⚠️ [Moralis] Unknown transaction type: ${swap.transactionType}`);
        console.warn(`   - soldIsSOL: ${soldIsSOL}, soldIsToken: ${soldIsToken}`);
        console.warn(`   - boughtIsSOL: ${boughtIsSOL}, boughtIsToken: ${boughtIsToken}`);
        return null; // Skip unknown transaction types
      }
    }
    
    // Log detection method for debugging (only for first few swaps to avoid spam)
    if (Math.random() < 0.1) { // Log 10% of swaps to avoid too much output
      console.log(`🔍 [Moralis] Swap type detection: ${isBuy ? 'BUY' : 'SELL'} (${detectionMethod})`);
    }

    let solAmount = 0;
    let tokenAmount = 0;

    if (isBuy) {
      // BUY: wallet sold SOL (quoteToken) and bought tokens (baseToken)
      // SOL should be in "sold", tokens should be in "bought"
      console.log(`🛒 [Moralis] Detected BUY transaction (Moralis type: ${swap.transactionType})`);
      console.log(`   - Sold: ${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol}) = ${swap.sold.amount}`);
      console.log(`   - Bought: ${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol}) = ${swap.bought.amount}`);
      console.log(`   - soldIsSOL: ${soldIsSOL}, boughtIsToken: ${boughtIsToken}`);
      
      if (soldIsSOL) {
        solAmount = parseFloat(swap.sold.amount);
        console.log(`   ✅ SOL amount from sold: ${solAmount.toFixed(4)}`);
      } else {
        console.warn(`⚠️ [Moralis] BUY transaction but SOL not found in sold. Sold: ${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol})`);
        // Try bought as fallback
        if (boughtIsSOL) {
          solAmount = parseFloat(swap.bought.amount);
          console.log(`   ⚠️ Using SOL from bought as fallback: ${solAmount.toFixed(4)}`);
        }
      }
      
      if (boughtIsToken) {
        tokenAmount = parseFloat(swap.bought.amount);
        console.log(`   ✅ Token amount from bought: ${tokenAmount.toFixed(4)}`);
      } else {
        console.warn(`⚠️ [Moralis] BUY transaction but token not found in bought. Bought: ${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol})`);
        // Try sold as fallback
        if (soldIsToken) {
          tokenAmount = parseFloat(swap.sold.amount);
          console.log(`   ⚠️ Using token from sold as fallback: ${tokenAmount.toFixed(4)}`);
        }
      }
    } else if (isSell) {
      // SELL: wallet sold tokens (baseToken) and bought SOL (quoteToken)
      // Tokens should be in "sold", SOL should be in "bought"
      console.log(`💰 [Moralis] Detected SELL transaction (Moralis type: ${swap.transactionType})`);
      console.log(`   - Sold: ${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol}) = ${swap.sold.amount}`);
      console.log(`   - Bought: ${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol}) = ${swap.bought.amount}`);
      console.log(`   - soldIsToken: ${soldIsToken}, boughtIsSOL: ${boughtIsSOL}`);
      
      if (soldIsToken) {
        tokenAmount = parseFloat(swap.sold.amount);
        console.log(`   ✅ Token amount from sold: ${tokenAmount.toFixed(4)}`);
      } else {
        console.warn(`⚠️ [Moralis] SELL transaction but token not found in sold. Sold: ${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol})`);
        // Try bought as fallback
        if (boughtIsToken) {
          tokenAmount = parseFloat(swap.bought.amount);
          console.log(`   ⚠️ Using token from bought as fallback: ${tokenAmount.toFixed(4)}`);
        }
      }
      
      if (boughtIsSOL) {
        solAmount = parseFloat(swap.bought.amount);
        console.log(`   ✅ SOL amount from bought: ${solAmount.toFixed(4)}`);
      } else {
        console.warn(`⚠️ [Moralis] SELL transaction but SOL not found in bought. Bought: ${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol})`);
        // Try sold as fallback
        if (soldIsSOL) {
          solAmount = parseFloat(swap.sold.amount);
          console.log(`   ⚠️ Using SOL from sold as fallback: ${solAmount.toFixed(4)}`);
        }
      }
    }

    // Fallback: if parsing failed, try using USD amounts to calculate SOL
    if (solAmount === 0 || tokenAmount === 0) {
      // Try to use USD amounts if available (Moralis provides usdAmount for both bought and sold)
      if (swap.sold.usdAmount > 0 && swap.bought.usdAmount > 0) {
        // For BUY: sold SOL (USD amount), bought tokens
        // For SELL: sold tokens (USD amount), bought SOL (USD amount)
        if (isBuy) {
          // BUY: sold SOL, bought tokens
          if (soldIsSOL || swap.sold.symbol === 'SOL' || swap.sold.symbol === 'WSOL') {
            // Use USD amount to calculate SOL if we have SOL price
            // For now, try to use the amount directly
            const soldAmount = parseFloat(swap.sold.amount);
            if (soldAmount > 0) {
              solAmount = soldAmount;
            }
          }
          if (boughtIsToken || swap.bought.symbol !== 'SOL' && swap.bought.symbol !== 'WSOL') {
            const boughtAmount = parseFloat(swap.bought.amount);
            if (boughtAmount > 0) {
              tokenAmount = boughtAmount;
            }
          }
        } else if (isSell) {
          // SELL: sold tokens, bought SOL
          if (soldIsToken || swap.sold.symbol !== 'SOL' && swap.sold.symbol !== 'WSOL') {
            const soldAmount = parseFloat(swap.sold.amount);
            if (soldAmount > 0) {
              tokenAmount = soldAmount;
            }
          }
          if (boughtIsSOL || swap.bought.symbol === 'SOL' || swap.bought.symbol === 'WSOL') {
            const boughtAmount = parseFloat(swap.bought.amount);
            if (boughtAmount > 0) {
              solAmount = boughtAmount;
            }
          }
        }
      }
      
      // If still couldn't parse, log warning and skip
      if (solAmount === 0 || tokenAmount === 0) {
        console.warn(`⚠️ [Moralis] Could not parse swap ${swap.transactionHash.slice(0, 8)}...: solAmount=${solAmount}, tokenAmount=${tokenAmount}`);
        console.warn(`   Transaction type: ${swap.transactionType}`);
        console.warn(`   Base token: ${swap.baseToken.slice(0, 8)}... | Quote token: ${swap.quoteToken.slice(0, 8)}...`);
        console.warn(`   Sold: ${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol}) = ${swap.sold.amount} (USD: $${swap.sold.usdAmount})`);
        console.warn(`   Bought: ${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol}) = ${swap.bought.amount} (USD: $${swap.bought.usdAmount})`);
        console.warn(`   Token mint: ${tokenMint.slice(0, 8)}...`);
        console.warn(`   soldIsSOL: ${soldIsSOL}, soldIsToken: ${soldIsToken}, boughtIsSOL: ${boughtIsSOL}, boughtIsToken: ${boughtIsToken}`);
        return null;
      }
    }

    const timestamp = this.isoToUnixTimestamp(swap.blockTimestamp);

    return {
      type: isBuy ? 'buy' : 'sell',
      solAmount,
      tokenAmount,
      timestamp,
      signature: swap.transactionHash,
    };
  }

  /**
   * Fetch wallet swaps from Moralis API
   * Returns all swaps for a wallet
   * Optionally filters by date range (fromDate in Unix seconds)
   */
  private async fetchWalletSwaps(
    walletAddress: string,
    cursor?: string,
    limit: number = 100,
    fromDate?: number // Unix timestamp in seconds (optional)
  ): Promise<MoralisSwapsResponse> {
    const params = new URLSearchParams({
      limit: limit.toString(),
    });
    
    if (cursor) {
      params.append('cursor', cursor);
    }
    
    // Add fromDate if provided (Moralis expects Unix timestamp in seconds)
    if (fromDate) {
      params.append('fromDate', fromDate.toString());
    }
    
    const url = `${MORALIS_BASE_URL}/account/mainnet/${walletAddress}/swaps?${params.toString()}`;

    const response = await fetch(url, {
      headers: {
        'X-API-Key': this.apiKey,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Moralis API: Unauthorized - Check your API key');
      }
      if (response.status === 429) {
        throw new Error('Moralis API: Rate limit exceeded - Please wait before retrying');
      }
      const errorText = await response.text();
      throw new Error(`Moralis API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    return response.json();
  }

  /**
   * Fetch transaction by signature using Solana RPC (fallback when Moralis doesn't return it)
   */
  private async fetchTransactionBySignature(signature: string): Promise<any> {
    // Use Helius RPC to get transaction details
    const heliusApiKey = process.env.NEXT_PUBLIC_HELIUS_API_KEY;
    if (!heliusApiKey) {
      console.warn(`⚠️ [Moralis] No Helius API key, cannot fetch transaction by signature`);
      return null;
    }

    try {
      const rpcUrl = `https://rpc.helius.xyz/?api-key=${heliusApiKey}`;
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getTransaction',
          params: [
            signature,
            {
              encoding: 'jsonParsed',
              maxSupportedTransactionVersion: 0
            }
          ]
        })
      });

      if (!response.ok) {
        console.warn(`⚠️ [Moralis] Failed to fetch transaction ${signature.slice(0, 8)}...: ${response.statusText}`);
        return null;
      }

      const data = await response.json();
      if (data.error) {
        console.warn(`⚠️ [Moralis] RPC error for transaction ${signature.slice(0, 8)}...:`, data.error);
        return null;
      }

      return data.result;
    } catch (error) {
      console.error(`❌ [Moralis] Error fetching transaction ${signature.slice(0, 8)}...:`, error);
      return null;
    }
  }

  /**
   * Get ALL swaps for a wallet + token
   * Uses Moralis API wallet endpoint (much faster - fetches wallet swaps directly)
   * Then filters results by token mint address
   * 
   * @param walletAddress - Wallet address to fetch swaps for
   * @param tokenMint - Token mint address to filter swaps
   * @param maxSwaps - Maximum number of swaps to return (safety limit)
   * @param fromDate - Optional: Unix timestamp in seconds to filter swaps from this date (e.g., launch date)
   */
  async getAllSwaps(
    walletAddress: string,
    tokenMint: string,
    maxSwaps: number = 10000, // Safety limit
    fromDate?: number // Optional: Unix timestamp in seconds
  ): Promise<ParsedSwap[]> {
    console.log(`🔍 [Moralis] Fetching swaps for wallet: ${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`);
    console.log(`🔍 [Moralis] Token mint: ${tokenMint.slice(0, 8)}...${tokenMint.slice(-8)}`);

    if (!this.apiKey) {
      throw new Error('Moralis API key not configured. Please set NEXT_PUBLIC_MORALIS_API_KEY in .env.local');
    }

    let allSwaps: ParsedSwap[] = [];
    let cursor: string | undefined;
    let hasMore = true;
    let totalFetched = 0;
    let pageCount = 0;
    let consecutivePagesWithoutTokenSwaps = 0;
    const MAX_PAGES_WITHOUT_TOKEN_SWAPS = 10; // Stop after 10 consecutive pages without swaps for this token
    const tokenMintLower = tokenMint.toLowerCase();

    // Paginate through all swaps for this wallet
    while (hasMore && allSwaps.length < maxSwaps) {
      try {
        pageCount++;
        const response: MoralisSwapsResponse = await this.fetchWalletSwaps(
          walletAddress,
          cursor,
          100, // Max per page
          pageCount === 1 ? fromDate : undefined // Pass fromDate only on first page
        );

        totalFetched += response.result.length;
        console.log(`📄 [Moralis] Page ${pageCount}: Fetched ${response.result.length} swaps from wallet (total fetched: ${totalFetched})`);

        // CRITICAL: Check if specific transaction hashes are in the response
        // User provided these buy transaction hashes that should be found:
        const expectedBuyHashes = [
          '2k6epKiMS6fsmUFCT9fQWiKt5PYqf8jbbKwfsNV1etjq6WSpERo8v76ZTYWmmPrGsVMn925AenpWF911Uiz8SGV',
          'xEG26AVxi68jQRk7GX4XEYPRRfHzhcAmW2JvX3B7XosyygMpvhLSYysbToUB48Rp7G3A3NvJr6PZufhWf2G98Kc',
          '4Spzt2sYBWbEkNc7SM8W8kBiaDTXfp6V19U3Co6V77nhqFV3xcfj4EYwAV2ak2sNHtJGt5nLa2Hido58cHXRHiPA',
          'uuHoo52StfzPUNMbamPgtd1HsLuGb7JfL9RYVbKoAtbUFGZn1PY6zR1bYgoW4t6RzE4rhSPW5bhy7VeQqWweBXL'
        ];
        
        // Check ALL pages for these specific transaction hashes
        const foundHashes = response.result.filter((swap: any) => 
          expectedBuyHashes.some(hash => swap.transactionHash === hash)
        );
        
        if (foundHashes.length > 0) {
          console.log(`✅ [Moralis] Page ${pageCount}: Found ${foundHashes.length} expected buy transactions!`);
          foundHashes.forEach((swap: any) => {
            console.log(`   ✅ Found hash: ${swap.transactionHash}`);
            console.log(`      - Type: ${swap.transactionType}`);
            console.log(`      - baseToken: ${swap.baseToken}`);
            console.log(`      - sold.address: ${swap.sold.address}`);
            console.log(`      - bought.address: ${swap.bought.address}`);
            console.log(`      - quoteToken: ${swap.quoteToken || 'N/A'}`);
            console.log(`      - Token mint we're looking for: ${tokenMint}`);
            
            // Check if this swap matches our token
            const baseTokenMatch = swap.baseToken.toLowerCase() === tokenMintLower;
            const soldTokenMatch = swap.sold.address.toLowerCase() === tokenMintLower;
            const boughtTokenMatch = swap.bought.address.toLowerCase() === tokenMintLower;
            const quoteTokenMatch = swap.quoteToken?.toLowerCase() === tokenMintLower;
            const tokenInAnyField = JSON.stringify(swap).toLowerCase().includes(tokenMintLower);
            
            console.log(`      - Matches our token? baseToken: ${baseTokenMatch}, sold: ${soldTokenMatch}, bought: ${boughtTokenMatch}, quoteToken: ${quoteTokenMatch}, inJson: ${tokenInAnyField}`);
          });
        } else if (pageCount <= 5) {
          // Only log first 5 pages to avoid spam
          console.log(`❌ [Moralis] Page ${pageCount}: Expected buy transaction hashes NOT found in this page`);
          if (pageCount === 1) {
            console.log(`   Looking for:`, expectedBuyHashes);
            console.log(`   Sample hashes from response:`, response.result.slice(0, 5).map((s: any) => s.transactionHash));
          }
        }

        // Log ALL swaps on first few pages to see what we're getting
        if (pageCount <= 5 && response.result.length > 0) {
          const allTypes = response.result.reduce((acc: any, s: any) => {
            acc[s.transactionType] = (acc[s.transactionType] || 0) + 1;
            return acc;
          }, {});
          console.log(`📊 [Moralis] Page ${pageCount} - ALL swaps types:`, allTypes);
          
          // Check if any swaps involve our token but weren't caught by filter
          const potentialMatches = response.result.filter(swap => {
            const baseTokenMatch = swap.baseToken.toLowerCase() === tokenMintLower;
            const soldTokenMatch = swap.sold.address.toLowerCase() === tokenMintLower;
            const boughtTokenMatch = swap.bought.address.toLowerCase() === tokenMintLower;
            const quoteTokenMatch = swap.quoteToken?.toLowerCase() === tokenMintLower;
            return baseTokenMatch || soldTokenMatch || boughtTokenMatch || quoteTokenMatch;
          });
          
          if (potentialMatches.length > 0) {
            console.log(`🔍 [Moralis] Page ${pageCount} - Found ${potentialMatches.length} potential matches (checking all fields)`);
            potentialMatches.slice(0, 5).forEach((swap: any, idx: number) => {
              console.log(`   Match ${idx + 1}: type=${swap.transactionType}, baseToken=${swap.baseToken.slice(0, 8)}..., sold=${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol}), bought=${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol})`);
            });
          }
          
          // CRITICAL: Check for buy swaps that might involve our token
          // Check ALL buy swaps on EVERY page, not just first 5
          const buySwaps = response.result.filter((s: any) => s.transactionType === 'buy');
          if (buySwaps.length > 0) {
            // Check ALL buy swaps for our token using the same filter as tokenSwapsRaw
            const buySwapsForOurToken = buySwaps.filter((swap: any) => {
              const baseTokenMatch = swap.baseToken.toLowerCase() === tokenMintLower;
              const soldTokenMatch = swap.sold.address.toLowerCase() === tokenMintLower;
              const boughtTokenMatch = swap.bought.address.toLowerCase() === tokenMintLower;
              const quoteTokenMatch = swap.quoteToken?.toLowerCase() === tokenMintLower;
              const tokenInAnyField = JSON.stringify(swap).toLowerCase().includes(tokenMintLower);
              return baseTokenMatch || soldTokenMatch || boughtTokenMatch || quoteTokenMatch || tokenInAnyField;
            });
            
            if (buySwapsForOurToken.length > 0) {
              console.log(`🛒 [Moralis] Page ${pageCount} - Found ${buySwapsForOurToken.length} BUY swaps for our token!`);
              buySwapsForOurToken.forEach((swap: any, idx: number) => {
                console.log(`   ✅ Buy ${idx + 1}: baseToken=${swap.baseToken.slice(0, 8)}..., sold=${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol}), bought=${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol})`);
                console.log(`      - sold.address: ${swap.sold.address}`);
                console.log(`      - bought.address: ${swap.bought.address}`);
                console.log(`      - baseToken: ${swap.baseToken}`);
                console.log(`      - quoteToken: ${swap.quoteToken || 'N/A'}`);
              });
            } else {
              // Log ALL buy swaps to see what we're getting (for debugging)
              // Check ALL buy swaps, not just first 5, to see if any match our token
              const buySwapsThatShouldMatch = buySwaps.filter((swap: any) => {
                const baseTokenMatch = swap.baseToken.toLowerCase() === tokenMintLower;
                const soldTokenMatch = swap.sold.address.toLowerCase() === tokenMintLower;
                const boughtTokenMatch = swap.bought.address.toLowerCase() === tokenMintLower;
                const quoteTokenMatch = swap.quoteToken?.toLowerCase() === tokenMintLower;
                const tokenInAnyField = JSON.stringify(swap).toLowerCase().includes(tokenMintLower);
                return baseTokenMatch || soldTokenMatch || boughtTokenMatch || quoteTokenMatch || tokenInAnyField;
              });
              
              if (buySwapsThatShouldMatch.length > 0) {
                console.log(`🛒 [Moralis] Page ${pageCount} - Found ${buySwapsThatShouldMatch.length} BUY swaps that SHOULD match but didn't pass filter!`);
                buySwapsThatShouldMatch.forEach((swap: any, idx: number) => {
                  console.log(`   ⚠️ Buy ${idx + 1} that should match:`);
                  console.log(`      - baseToken: ${swap.baseToken} (match: ${swap.baseToken.toLowerCase() === tokenMintLower})`);
                  console.log(`      - sold.address: ${swap.sold.address} (match: ${swap.sold.address.toLowerCase() === tokenMintLower})`);
                  console.log(`      - bought.address: ${swap.bought.address} (match: ${swap.bought.address.toLowerCase() === tokenMintLower})`);
                  console.log(`      - quoteToken: ${swap.quoteToken || 'N/A'} (match: ${swap.quoteToken?.toLowerCase() === tokenMintLower})`);
                  console.log(`      - Looking for token: ${tokenMint}`);
                });
              } else if (pageCount <= 10 || (pageCount % 10 === 0)) {
                console.log(`🛒 [Moralis] Page ${pageCount} - Found ${buySwaps.length} BUY swaps total, checking if any match our token ${tokenMint}`);
                
                // Check ALL buy swaps on this page to see if any match our token
                // Use a more thorough check - maybe the token is in a different field
                const matchingBuySwaps = buySwaps.filter((swap: any) => {
                  // Check all possible fields
                  const checks = {
                    baseToken: swap.baseToken.toLowerCase() === tokenMintLower,
                    soldAddress: swap.sold.address.toLowerCase() === tokenMintLower,
                    boughtAddress: swap.bought.address.toLowerCase() === tokenMintLower,
                    quoteToken: swap.quoteToken?.toLowerCase() === tokenMintLower,
                    inJson: JSON.stringify(swap).toLowerCase().includes(tokenMintLower),
                  };
                  
                  const matches = Object.values(checks).some(v => v);
                  
                  if (matches && pageCount <= 5) {
                    console.log(`   ✅ Found matching buy swap! Checks:`, checks);
                    console.log(`      - baseToken: ${swap.baseToken}`);
                    console.log(`      - sold.address: ${swap.sold.address}`);
                    console.log(`      - bought.address: ${swap.bought.address}`);
                    console.log(`      - quoteToken: ${swap.quoteToken || 'N/A'}`);
                  }
                  
                  return matches;
                });
                
                if (matchingBuySwaps.length === 0 && pageCount <= 5) {
                  // Log first few buy swaps to see what tokens they involve
                  buySwaps.slice(0, 3).forEach((swap: any, idx: number) => {
                    console.log(`   Buy ${idx + 1}: baseToken=${swap.baseToken}, sold=${swap.sold.address}, bought=${swap.bought.address}`);
                  });
                }
              }
            }
          }
        }

        // Filter swaps for this specific token mint - check ALL possible fields
        // Also check if token appears in ANY field (some swaps might have token in unexpected places)
        const tokenSwapsRaw = response.result.filter(swap => {
          const baseTokenMatch = swap.baseToken.toLowerCase() === tokenMintLower;
          const soldTokenMatch = swap.sold.address.toLowerCase() === tokenMintLower;
          const boughtTokenMatch = swap.bought.address.toLowerCase() === tokenMintLower;
          const quoteTokenMatch = swap.quoteToken?.toLowerCase() === tokenMintLower;
          
          // Also check if token mint appears anywhere in the swap object (catch-all)
          const tokenInAnyField = 
            JSON.stringify(swap).toLowerCase().includes(tokenMintLower);
          
          return baseTokenMatch || soldTokenMatch || boughtTokenMatch || quoteTokenMatch || tokenInAnyField;
        });
        
        console.log(`🔍 [Moralis] Page ${pageCount}: Found ${tokenSwapsRaw.length} swaps matching token ${tokenMint.slice(0, 8)}...${tokenMint.slice(-4)}`);
        
               // Log first few swaps for debugging if no matches found
               if (tokenSwapsRaw.length === 0 && pageCount === 1 && response.result.length > 0) {
                 console.log(`🔍 [Moralis] Looking for token: ${tokenMint}`);
                 console.log(`🔍 [Moralis] Sample tokens from first page:`, response.result.slice(0, 5).map(s => ({
                   baseToken: s.baseToken.slice(0, 8) + '...',
                   soldToken: s.sold.address.slice(0, 8) + '...',
                   boughtToken: s.bought.address.slice(0, 8) + '...',
                   type: s.transactionType,
                   hash: s.transactionHash.slice(0, 8) + '...',
                 })));
               }
               
               // Log transaction types distribution for debugging
               if (pageCount === 1 && response.result.length > 0) {
                 const typeCounts = response.result.reduce((acc: any, s: any) => {
                   acc[s.transactionType] = (acc[s.transactionType] || 0) + 1;
                   return acc;
                 }, {});
                 console.log(`📊 [Moralis] Transaction types on page ${pageCount}:`, typeCounts);
                 
                 // Log sample swaps with their types
                 console.log(`📊 [Moralis] Sample swaps:`, response.result.slice(0, 3).map((s: any) => ({
                   type: s.transactionType,
                   baseToken: s.baseToken.slice(0, 8) + '...',
                   sold: { address: s.sold.address.slice(0, 8) + '...', symbol: s.sold.symbol, amount: s.sold.amount },
                   bought: { address: s.bought.address.slice(0, 8) + '...', symbol: s.bought.symbol, amount: s.bought.amount },
                 })));
               }

        // Parse swaps
        let parsedCount = 0;
        let buyCount = 0;
        let sellCount = 0;
        let failedCount = 0;
        
        const tokenSwaps = tokenSwapsRaw
          .map((swap) => {
            const parsed = this.parseMoralisSwap(swap, tokenMint);
            if (!parsed) {
              failedCount++;
              console.warn(`⚠️ [Moralis] Failed to parse swap ${swap.transactionHash.slice(0, 8)}...`);
              console.warn(`   - Moralis type: ${swap.transactionType}`);
              console.warn(`   - Base token: ${swap.baseToken.slice(0, 8)}...`);
              console.warn(`   - Sold: ${swap.sold.address.slice(0, 8)}... (${swap.sold.symbol}) = ${swap.sold.amount}`);
              console.warn(`   - Bought: ${swap.bought.address.slice(0, 8)}... (${swap.bought.symbol}) = ${swap.bought.amount}`);
            } else {
              parsedCount++;
              if (parsed.type === 'buy') buyCount++;
              else if (parsed.type === 'sell') sellCount++;
            }
            return parsed;
          })
          .filter((swap): swap is ParsedSwap => swap !== null);
        
        if (tokenSwapsRaw.length > 0) {
          console.log(`🔍 [Moralis] Parsing results for page ${pageCount}:`);
          console.log(`   - Raw swaps found: ${tokenSwapsRaw.length}`);
          console.log(`   - Successfully parsed: ${parsedCount} (${buyCount} buys, ${sellCount} sells)`);
          console.log(`   - Failed to parse: ${failedCount}`);
        }

        if (tokenSwaps.length > 0) {
          consecutivePagesWithoutTokenSwaps = 0; // Reset counter
          allSwaps = [...allSwaps, ...tokenSwaps];
          console.log(`✅ [Moralis] Successfully parsed ${tokenSwaps.length} swaps for token on this page (total: ${allSwaps.length})`);
          
          // Log first swap details for debugging
          if (pageCount === 1 && tokenSwaps.length > 0) {
            const firstSwap = tokenSwaps[0];
            console.log(`📝 [Moralis] Example swap: ${firstSwap.type} | SOL: ${firstSwap.solAmount.toFixed(4)} | Tokens: ${firstSwap.tokenAmount} | Date: ${new Date(firstSwap.timestamp * 1000).toISOString()}`);
          }
        } else {
          consecutivePagesWithoutTokenSwaps++;
          
          // If we've already found some swaps and haven't found any in the last few pages, stop
          // BUT: If we only found sells and no buys, continue searching for buys!
          const hasBuys = allSwaps.some(s => s.type === 'buy');
          const hasSells = allSwaps.some(s => s.type === 'sell');
          
          // If we have sells but no buys, DON'T stop even after MAX_PAGES_WITHOUT_TOKEN_SWAPS
          // Continue searching until we find buys or reach max pages
          if (hasSells && !hasBuys) {
            // Reset counter to continue searching
            consecutivePagesWithoutTokenSwaps = 0;
            
            if (pageCount % 5 === 0) {
              console.warn(`⚠️ [Moralis] Found ${allSwaps.length} swaps (${allSwaps.filter(s => s.type === 'sell').length} sells, 0 buys)`);
              console.warn(`⚠️ Continuing search for buy swaps on page ${pageCount}...`);
            }
            
            // Check ALL buy swaps on this page to see if any involve our token but weren't caught
            const buySwapsOnPage = response.result.filter((s: any) => s.transactionType === 'buy');
            if (buySwapsOnPage.length > 0 && pageCount <= 20) {
              const buySwapsForOurToken = buySwapsOnPage.filter((swap: any) => {
                const baseTokenMatch = swap.baseToken.toLowerCase() === tokenMintLower;
                const soldTokenMatch = swap.sold.address.toLowerCase() === tokenMintLower;
                const boughtTokenMatch = swap.bought.address.toLowerCase() === tokenMintLower;
                const quoteTokenMatch = swap.quoteToken?.toLowerCase() === tokenMintLower;
                const tokenInAnyField = JSON.stringify(swap).toLowerCase().includes(tokenMintLower);
                return baseTokenMatch || soldTokenMatch || boughtTokenMatch || quoteTokenMatch || tokenInAnyField;
              });
              
              if (buySwapsForOurToken.length === 0 && pageCount <= 10) {
                // Log a sample of buy swaps to see what we're missing
                console.log(`🔍 [Moralis] Page ${pageCount} - Checking ${buySwapsOnPage.length} buy swaps for our token ${tokenMint.slice(0, 8)}...`);
                buySwapsOnPage.slice(0, 5).forEach((swap: any, idx: number) => {
                  console.log(`   Buy ${idx + 1}: baseToken=${swap.baseToken.slice(0, 8)}..., sold=${swap.sold.address.slice(0, 8)}..., bought=${swap.bought.address.slice(0, 8)}...`);
                });
              }
            }
          } else if (allSwaps.length > 0 && consecutivePagesWithoutTokenSwaps >= MAX_PAGES_WITHOUT_TOKEN_SWAPS) {
            // Only stop if we have both buys and sells, or no swaps at all
            console.log(`⏹️ [Moralis] Stopping pagination: Found ${allSwaps.length} swaps for token (${allSwaps.filter(s => s.type === 'buy').length} buys, ${allSwaps.filter(s => s.type === 'sell').length} sells)`);
            hasMore = false;
            break;
          }
        }

        // Check if there are more pages
        // CRITICAL: Always continue pagination if we have sells but no buys
        const hasBuys = allSwaps.some(s => s.type === 'buy');
        const hasSells = allSwaps.some(s => s.type === 'sell');
        const maxPagesToSearch = (hasSells && !hasBuys) ? 100 : 50; // Search MUCH longer if we have sells but no buys
        
        if (response.cursor) {
          // Always continue if there's a cursor (more pages available)
          cursor = response.cursor;
          hasMore = true;
          
          // Log pagination status every 10 pages
          if (hasSells && !hasBuys && pageCount % 10 === 0) {
            console.log(`📄 [Moralis] Page ${pageCount}: Continuing pagination (found ${allSwaps.length} swaps: ${allSwaps.filter(s => s.type === 'sell').length} sells, 0 buys)`);
            console.log(`📄 [Moralis] Next cursor: ${cursor.slice(0, 20)}...`);
          }
        } else {
          // No more pages available
          hasMore = false;
          if (hasSells && !hasBuys) {
            console.error(`❌ [Moralis] No more pages available after page ${pageCount}`);
            console.error(`❌ Found ${allSwaps.length} swaps total (${allSwaps.filter(s => s.type === 'sell').length} sells, 0 buys)`);
            console.error(`❌ Last page had ${response.result.length} swaps`);
            console.error(`❌ This means Moralis doesn't have buy swaps indexed for wallet ${walletAddress.slice(0, 8)}... and token ${tokenMint.slice(0, 8)}...`);
          }
        }

        // If we've fetched a lot but found no swaps for this token, stop
        // (the wallet might not have traded this token, stop after reasonable limit)
        
        if (allSwaps.length === 0 && totalFetched >= 1000) {
          console.log(`⚠️ [Moralis] No swaps found for token after ${totalFetched} wallet swaps. Stopping search.`);
          hasMore = false;
          break;
        }
        
        // Also stop if we've searched too many pages (safety limit)
        // BUT: If we have sells but no buys, continue searching up to maxPagesToSearch
        if (pageCount >= maxPagesToSearch) {
          if (hasSells && !hasBuys) {
            console.error(`❌ [Moralis] Reached max pages limit (${maxPagesToSearch}) but still no buy swaps found!`);
            console.error(`❌ Found ${allSwaps.length} swaps total (${allSwaps.filter(s => s.type === 'sell').length} sells, 0 buys)`);
            console.error(`❌ This suggests that Moralis doesn't have buy swaps indexed for this wallet/token`);
          } else {
            console.log(`⏹️ [Moralis] Reached max pages limit (${maxPagesToSearch}). Found ${allSwaps.length} swaps total.`);
          }
          hasMore = false;
          break;
        }

      } catch (error) {
        console.error(`❌ [Moralis] Error fetching swaps:`, error);
        throw error;
      }
    }

    if (allSwaps.length >= maxSwaps) {
      console.warn(`⚠️ [Moralis] Reached safety limit of ${maxSwaps} swaps. There might be more.`);
    }

        const buySwaps = allSwaps.filter(s => s.type === 'buy');
        const sellSwaps = allSwaps.filter(s => s.type === 'sell');
        console.log(`✅ [Moralis] Found ${allSwaps.length} swaps total (${buySwaps.length} buys, ${sellSwaps.length} sells) after fetching ${totalFetched} wallet swaps from API`);
        
        // CRITICAL: If we have sells but no buys, try to fetch missing buy transactions by signature
        // User provided these buy transaction hashes that should be found:
        const expectedBuyHashes = [
          '2k6epKiMS6fsmUFCT9fQWiKt5PYqf8jbbKwfsNV1etjq6WSpERo8v76ZTYWmmPrGsVMn925AenpWF911Uiz8SGV',
          'xEG26AVxi68jQRk7GX4XEYPRRfHzhcAmW2JvX3B7XosyygMpvhLSYysbToUB48Rp7G3A3NvJr6PZufhWf2G98Kc',
          '4Spzt2sYBWbEkNc7SM8W8kBiaDTXfp6V19U3Co6V77nhqFV3xcfj4EYwAV2ak2sNHtJGt5nLa2Hido58cHXRHiPA',
          'uuHoo52StfzPUNMbamPgtd1HsLuGb7JfL9RYVbKoAtbUFGZn1PY6zR1bYgoW4t6RzE4rhSPW5bhy7VeQqWweBXL'
        ];
        
        if (sellSwaps.length > 0 && buySwaps.length === 0 && walletAddress === '6RfVMfDpotpQ9QMDjRThVCpHhLtH8HpR3a4hG4SUEsXY') {
          console.warn(`⚠️ [Moralis] Found ${sellSwaps.length} sells but 0 buys. Attempting to fetch missing buy transactions by signature...`);
          
          // Try to fetch each expected buy transaction
          for (const hash of expectedBuyHashes) {
            try {
              const txData = await this.fetchTransactionBySignature(hash);
              if (txData) {
                console.log(`✅ [Moralis] Successfully fetched transaction ${hash.slice(0, 8)}... via RPC`);
                // TODO: Parse this transaction and add it to allSwaps
                // This requires parsing the Solana transaction format, which is complex
                // For now, just log that we found it
              }
            } catch (error) {
              console.warn(`⚠️ [Moralis] Failed to fetch transaction ${hash.slice(0, 8)}...:`, error);
            }
          }
        }
        
        // Detailed summary of parsed swaps
        if (allSwaps.length > 0) {
          const totalSOLFromBuys = buySwaps.reduce((sum, s) => sum + s.solAmount, 0);
          const totalSOLFromSells = sellSwaps.reduce((sum, s) => sum + s.solAmount, 0);
          const totalTokensFromBuys = buySwaps.reduce((sum, s) => sum + s.tokenAmount, 0);
          const totalTokensFromSells = sellSwaps.reduce((sum, s) => sum + s.tokenAmount, 0);
          
          console.log(`📊 [Moralis] Parsed swaps summary:`);
          console.log(`   - BUYS: ${buySwaps.length} swaps | SOL spent: ${totalSOLFromBuys.toFixed(4)} | Tokens bought: ${totalTokensFromBuys.toFixed(4)}`);
          console.log(`   - SELLS: ${sellSwaps.length} swaps | SOL received: ${totalSOLFromSells.toFixed(4)} | Tokens sold: ${totalTokensFromSells.toFixed(4)}`);
          
          if (buySwaps.length > 0) {
            console.log(`   ✅ Sample BUY swaps:`, buySwaps.slice(0, 2).map(s => ({
              solAmount: s.solAmount.toFixed(4),
              tokenAmount: s.tokenAmount.toFixed(4),
              timestamp: new Date(s.timestamp * 1000).toISOString(),
            })));
          }
          if (sellSwaps.length > 0) {
            console.log(`   ✅ Sample SELL swaps:`, sellSwaps.slice(0, 2).map(s => ({
              solAmount: s.solAmount.toFixed(4),
              tokenAmount: s.tokenAmount.toFixed(4),
              timestamp: new Date(s.timestamp * 1000).toISOString(),
            })));
          }
        }
        
        if (buySwaps.length === 0 && sellSwaps.length > 0) {
          console.error(`❌ [Moralis] CRITICAL: No buy swaps found but ${sellSwaps.length} sell swaps found!`);
          console.error(`❌ This means realizedPnL will be INCORRECT because totalSOLSpent = 0`);
          console.error(`❌ Possible causes:`);
          console.error(`   1. Moralis doesn't return buy transactions for this wallet/token`);
          console.error(`   2. All buy transactions are classified as 'sell' by Moralis`);
          console.error(`   3. Buy transactions happened before Moralis data availability (Sept 2024)`);
          console.error(`   4. Buy transactions are filtered out before parsing`);
          console.error(`❌ Sample sell swaps (check if any should be buys):`, sellSwaps.slice(0, 3).map(s => ({
            type: s.type,
            solAmount: s.solAmount.toFixed(4),
            tokenAmount: s.tokenAmount.toFixed(4),
            timestamp: new Date(s.timestamp * 1000).toISOString(),
          })));
        }

    return allSwaps;
  }
}

// Singleton instance
export const moralisParser = new MoralisTransactionParser();
