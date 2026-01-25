import type { HeliusTransaction, ParsedSwap } from "./types";

const HELIUS_BASE_URL = "https://api.helius.xyz";

export class HeliusTransactionParser {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_HELIUS_API_KEY || "";
  }

  /**
   * Fetch transactions for a wallet
   * Includes retry logic with exponential backoff
   */
  async getWalletTransactions(
    walletAddress: string,
    beforeSignature?: string,
    retries: number = 2
  ): Promise<HeliusTransaction[]> {
    const url = `${HELIUS_BASE_URL}/v0/addresses/${walletAddress}/transactions?api-key=${this.apiKey}${
      beforeSignature ? `&before=${beforeSignature}` : ''
    }`;
    
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url);
        
        if (!response.ok) {
          // Rate limit: wait longer before retry
          if (response.status === 429 && attempt < retries) {
            const delay = Math.pow(2, attempt) * 2000; // 2s, 4s, 8s
            console.log(`⚠️ Rate limited, waiting ${delay}ms before retry...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
          throw new Error(`Helius API error: ${response.statusText}`);
        }
        
        return await response.json();
      } catch (error) {
        if (attempt === retries) {
          console.error(`❌ Error fetching transactions for ${walletAddress} after ${retries + 1} attempts:`, error);
          return [];
        }
        
        // Exponential backoff for other errors
        const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    return [];
  }

  /**
   * Parse swap transactions for specific token
   * Identifies buys (SOL → Token) and sells (Token → SOL)
   */
  parseSwapTransactions(
    transactions: HeliusTransaction[],
    tokenMint: string,
    walletAddress: string
  ): ParsedSwap[] {
    const swaps: ParsedSwap[] = [];

    for (const tx of transactions) {
      // Skip failed transactions
      if (tx.type === 'UNKNOWN' || !tx.tokenTransfers || tx.tokenTransfers.length === 0) {
        continue;
      }

      // Look for token transfer involving our token
      const tokenTransfer = tx.tokenTransfers.find(
        t => t.mint.toLowerCase() === tokenMint.toLowerCase() &&
             (t.fromUserAccount === walletAddress || t.toUserAccount === walletAddress)
      );

      if (!tokenTransfer) continue;

      // Determine if BUY or SELL first (based on token transfer direction)
      const isBuy = tokenTransfer.toUserAccount === walletAddress;
      
      // Prefer accountData for native balance changes (more reliable)
      let solAmount = 0;
      
      if (tx.accountData) {
        const accountChange = tx.accountData.find(
          acc => acc.account === walletAddress
        );
        if (accountChange && accountChange.nativeBalanceChange !== undefined) {
          // nativeBalanceChange: negative = wallet spent SOL, positive = wallet received SOL
          // For BUY: should be negative (wallet spent)
          // For SELL: should be positive (wallet received)
          const balanceChange = accountChange.nativeBalanceChange / 1e9; // Convert lamports to SOL
          
          if (isBuy) {
            // BUY: wallet spent SOL, balanceChange should be negative
            solAmount = Math.abs(balanceChange); // Amount spent (always positive)
          } else {
            // SELL: wallet received SOL, balanceChange should be positive
            solAmount = Math.abs(balanceChange); // Amount received (always positive)
          }
        }
      }
      
      // Fallback to nativeTransfers if accountData didn't work
      if (solAmount === 0 && tx.nativeTransfers) {
        const solTransfer = tx.nativeTransfers.find(
          t => t.fromUserAccount === walletAddress || t.toUserAccount === walletAddress
        );
        
        if (solTransfer) {
          if (isBuy) {
            // BUY: wallet sends SOL
            if (solTransfer.fromUserAccount === walletAddress) {
              solAmount = Math.abs(solTransfer.amount) / 1e9;
            }
          } else {
            // SELL: wallet receives SOL
            if (solTransfer.toUserAccount === walletAddress) {
              solAmount = Math.abs(solTransfer.amount) / 1e9;
            }
          }
        }
      }
      
      // Skip if we couldn't determine SOL amount (likely not a swap)
      if (solAmount === 0) continue;

      swaps.push({
        type: isBuy ? 'buy' : 'sell',
        solAmount,
        tokenAmount: tokenTransfer.tokenAmount,
        timestamp: tx.timestamp,
        signature: tx.signature
      });
    }

    return swaps;
  }

  /**
   * Get ALL swaps for a wallet + token (handles pagination)
   * Increased limit to 500 transactions to find older swaps (e.g., trades from 3+ days ago)
   * For bundle wallets with few transactions, this is more than enough.
   * Recent swaps are fetched first, so we paginate until we find all swaps for this token.
   */
  async getAllSwaps(
    walletAddress: string,
    tokenMint: string,
    maxTransactions: number = 500
  ): Promise<ParsedSwap[]> {
    let allSwaps: ParsedSwap[] = [];
    let beforeSignature: string | undefined;
    let hasMore = true;
    let totalFetched = 0;
    let pagesWithoutSwaps = 0; // Track consecutive pages without swaps
    const MAX_PAGES_WITHOUT_SWAPS = 3; // Stop after 3 consecutive pages without swaps

    console.log(`🔍 Fetching swap history for wallet: ${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`);

    // Pagination: Helius returns max 100 txs per request
    while (hasMore && totalFetched < maxTransactions) {
      const transactions = await this.getWalletTransactions(
        walletAddress,
        beforeSignature
      );

      if (transactions.length === 0) {
        hasMore = false;
        break;
      }

      totalFetched += transactions.length;

      // Log timestamp range for this page
      if (transactions.length > 0) {
        const oldestTx = transactions[transactions.length - 1];
        const newestTx = transactions[0];
        const oldestDate = new Date(oldestTx.timestamp * 1000).toISOString();
        const newestDate = new Date(newestTx.timestamp * 1000).toISOString();
        console.log(`📅 Page timestamp range: ${oldestDate} to ${newestDate} (${transactions.length} txs)`);
      }

      const swaps = this.parseSwapTransactions(
        transactions,
        tokenMint,
        walletAddress
      );

      // If we found swaps, reset the counter and log their timestamps
      if (swaps.length > 0) {
        pagesWithoutSwaps = 0;
        allSwaps = [...allSwaps, ...swaps];
        const swapDates = swaps.map(s => new Date(s.timestamp * 1000).toISOString());
        console.log(`📄 Page: Found ${swaps.length} swaps (total: ${allSwaps.length}, fetched: ${totalFetched} txs)`);
        console.log(`   Swap dates: ${swapDates.join(', ')}`);
      } else {
        pagesWithoutSwaps++;
        // If we've already found some swaps and haven't found any in the last few pages, stop
        // This means we've likely found all swaps for this token
        // BUT: Continue if we haven't found any swaps yet (they might be older)
        if (allSwaps.length > 0 && pagesWithoutSwaps >= MAX_PAGES_WITHOUT_SWAPS) {
          console.log(`⏹️ Stopping pagination: Found ${allSwaps.length} swaps, but no swaps in last ${MAX_PAGES_WITHOUT_SWAPS} pages`);
          hasMore = false;
          break;
        }
        // If we haven't found any swaps yet, continue searching (they might be older)
        if (allSwaps.length === 0) {
          console.log(`🔍 No swaps found yet, continuing pagination... (page ${pagesWithoutSwaps})`);
        }
      }

      // Continue pagination if we got 100 results (max per page)
      if (transactions.length === 100) {
        beforeSignature = transactions[transactions.length - 1].signature;
      } else {
        hasMore = false;
      }
    }

    console.log(`✅ Found ${allSwaps.length} swaps (${allSwaps.filter(s => s.type === 'buy').length} buys, ${allSwaps.filter(s => s.type === 'sell').length} sells) after fetching ${totalFetched} transactions`);

    return allSwaps;
  }
}

// Singleton instance
export const heliusParser = new HeliusTransactionParser();
