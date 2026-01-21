import type { HeliusTransaction, ParsedSwap } from "./types";

const HELIUS_BASE_URL = "https://api.helius.xyz";

export class HeliusTransactionParser {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_HELIUS_API_KEY || "";
  }

  /**
   * Fetch transactions for a wallet
   */
  async getWalletTransactions(
    walletAddress: string,
    beforeSignature?: string
  ): Promise<HeliusTransaction[]> {
    const url = `${HELIUS_BASE_URL}/v0/addresses/${walletAddress}/transactions?api-key=${this.apiKey}${
      beforeSignature ? `&before=${beforeSignature}` : ''
    }`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Helius API error: ${response.statusText}`);
      }
      
      return response.json();
    } catch (error) {
      console.error(`❌ Error fetching transactions for ${walletAddress}:`, error);
      return [];
    }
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

      // Find corresponding SOL transfer
      const solTransfer = tx.nativeTransfers?.find(
        t => t.fromUserAccount === walletAddress || t.toUserAccount === walletAddress
      );

      // Alternative: check accountData for native balance changes
      let solAmount = 0;
      
      if (solTransfer) {
        solAmount = Math.abs(solTransfer.amount) / 1e9; // Lamports to SOL
      } else if (tx.accountData) {
        // Fallback: use account balance changes
        const accountChange = tx.accountData.find(
          acc => acc.account === walletAddress
        );
        if (accountChange) {
          solAmount = Math.abs(accountChange.nativeBalanceChange) / 1e9;
        }
      }

      // Determine if BUY or SELL
      const isBuy = tokenTransfer.toUserAccount === walletAddress;
      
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
   */
  async getAllSwaps(
    walletAddress: string,
    tokenMint: string,
    maxTransactions: number = 1000
  ): Promise<ParsedSwap[]> {
    let allSwaps: ParsedSwap[] = [];
    let beforeSignature: string | undefined;
    let hasMore = true;
    let totalFetched = 0;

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

      const swaps = this.parseSwapTransactions(
        transactions,
        tokenMint,
        walletAddress
      );

      allSwaps = [...allSwaps, ...swaps];

      // Continue pagination if we got 100 results (max per page)
      if (transactions.length === 100) {
        beforeSignature = transactions[transactions.length - 1].signature;
      } else {
        hasMore = false;
      }
    }

    console.log(`✅ Found ${allSwaps.length} swaps (${allSwaps.filter(s => s.type === 'buy').length} buys, ${allSwaps.filter(s => s.type === 'sell').length} sells)`);

    return allSwaps;
  }
}

// Singleton instance
export const heliusParser = new HeliusTransactionParser();
