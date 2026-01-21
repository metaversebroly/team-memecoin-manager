import type { 
  HeliusBalanceResponse, 
  HeliusTokenMetadata 
} from "./types";

const HELIUS_BASE_URL = "https://api.helius.xyz";

class HeliusClient {
  private apiKey: string;
  private requestCount: number = 0;
  private resetTime: number = Date.now() + 60000;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_HELIUS_API_KEY || "";
  }

  // Rate limiting: Helius free tier = 50 req/min
  private async checkRateLimit() {
    if (Date.now() > this.resetTime) {
      this.requestCount = 0;
      this.resetTime = Date.now() + 60000;
    }
    
    if (this.requestCount >= 45) { // Safety margin
      const waitTime = this.resetTime - Date.now();
      console.warn(`⏳ Rate limit approaching, waiting ${waitTime}ms`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.requestCount = 0;
      this.resetTime = Date.now() + 60000;
    }
    
    this.requestCount++;
  }

  /**
   * Get wallet balances (SOL + all tokens)
   */
  async getWalletBalances(address: string): Promise<HeliusBalanceResponse> {
    await this.checkRateLimit();
    
    const url = `${HELIUS_BASE_URL}/v0/addresses/${address}/balances?api-key=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Helius API error: ${response.statusText}`);
      }
      
      return response.json();
    } catch (error) {
      console.error(`❌ Error fetching balances for ${address}:`, error);
      throw error;
    }
  }

  /**
   * Get token metadata (name, symbol, logo)
   * TEMPORARY: Disabled due to CORS issues from browser
   * Returns mock data for now
   */
  async getTokenMetadata(mintAddress: string): Promise<HeliusTokenMetadata | null> {
    console.warn(`⚠️ Token metadata fetch disabled (CORS issue). Using fallback data.`);
    
    // Return minimal mock metadata
    return {
      account: mintAddress,
      offChainMetadata: {
        metadata: {
          name: mintAddress.slice(0, 8) + '...',
          symbol: 'TOKEN',
          image: '',
          description: '',
          attributes: []
        }
      }
    } as HeliusTokenMetadata;
    
    // Original code commented out (CORS issue):
    // await this.checkRateLimit();
    // const url = `${HELIUS_BASE_URL}/v1/tokens/metadata?api-key=${this.apiKey}`;
    // const response = await fetch(url, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ mintAccounts: [mintAddress] })
    // });
  }

  /**
   * Get token amount for specific wallet (helper function)
   */
  async getWalletTokenValue(
    walletAddress: string,
    tokenMint: string
  ): Promise<{ amount: number; rawAmount: string }> {
    try {
      const balances = await this.getWalletBalances(walletAddress);
      
      const token = balances.tokens.find(
        t => t.mint.toLowerCase() === tokenMint.toLowerCase()
      );
      
      if (!token) {
        return { amount: 0, rawAmount: "0" };
      }
      
      const amount = parseInt(token.amount) / Math.pow(10, token.decimals);
      
      return { amount, rawAmount: token.amount };
    } catch (error) {
      console.error(`❌ Error fetching wallet token value:`, error);
      return { amount: 0, rawAmount: "0" };
    }
  }

  /**
   * Batch fetch for multiple wallets (with rate limiting)
   */
  async getMultiWalletTokenValues(
    walletAddresses: string[],
    tokenMint: string
  ): Promise<Map<string, { amount: number; rawAmount: string }>> {
    const results = new Map();
    
    console.log(`📊 Fetching token values for ${walletAddresses.length} wallets...`);
    
    for (const address of walletAddresses) {
      try {
        const value = await this.getWalletTokenValue(address, tokenMint);
        results.set(address, value);
      } catch (error) {
        console.error(`❌ Failed to fetch for wallet ${address}:`, error);
        results.set(address, { amount: 0, rawAmount: "0" });
      }
    }
    
    return results;
  }
}

// Singleton instance
export const heliusClient = new HeliusClient();
