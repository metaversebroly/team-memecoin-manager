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
   * Get token amount for specific wallet using RPC getTokenAccountsByOwner (more reliable)
   */
  async getWalletTokenValue(
    walletAddress: string,
    tokenMint: string
  ): Promise<{ amount: number; rawAmount: string }> {
    try {
      console.log(`🔍 [Helius] Fetching token balance for wallet ${walletAddress.slice(0, 8)}... and token ${tokenMint.slice(0, 8)}...`);
      
      // Try method 1: Use RPC getTokenAccountsByOwner (more reliable for ATA)
      if (this.apiKey) {
        try {
          console.log(`🔍 [Helius RPC] Using RPC method getTokenAccountsByOwner...`);
          const rpcUrl = `https://rpc.helius.xyz/?api-key=${this.apiKey}`;
          const rpcResponse = await fetch(rpcUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id: 1,
              method: 'getTokenAccountsByOwner',
              params: [
                walletAddress,
                { mint: tokenMint },
                { encoding: 'jsonParsed' }
              ]
            })
          });
          
          if (rpcResponse.ok) {
            const rpcData = await rpcResponse.json();
            console.log(`🔍 [Helius RPC] Response:`, JSON.stringify(rpcData).slice(0, 500));
            
            if (rpcData.error) {
              console.warn(`⚠️ [Helius RPC] RPC error:`, rpcData.error);
            } else if (rpcData.result && rpcData.result.value && rpcData.result.value.length > 0) {
              const tokenAccount = rpcData.result.value[0];
              const parsedInfo = tokenAccount.account.data.parsed?.info;
              if (parsedInfo) {
                const amount = parsedInfo.tokenAmount?.uiAmount || 0;
                const rawAmount = parsedInfo.tokenAmount?.amount || "0";
                const decimals = parsedInfo.tokenAmount?.decimals || 0;
                
                console.log(`✅ [Helius RPC] Found token: ${amount.toFixed(4)} tokens (raw: ${rawAmount}, decimals: ${decimals})`);
                return { amount, rawAmount };
              }
            } else {
              console.log(`⚠️ [Helius RPC] No token accounts found for this mint`);
            }
          } else {
            console.warn(`⚠️ [Helius RPC] HTTP error: ${rpcResponse.status} ${rpcResponse.statusText}`);
          }
        } catch (rpcError: any) {
          console.warn(`⚠️ [Helius] RPC method failed, trying balances endpoint:`, rpcError?.message || rpcError);
        }
      } else {
        console.warn(`⚠️ [Helius] No API key configured, skipping RPC method`);
      }
      
      // Fallback method 2: Use balances endpoint
      console.log(`🔍 [Helius] Trying balances endpoint...`);
      const balances = await this.getWalletBalances(walletAddress);
      
      console.log(`🔍 [Helius] Found ${balances.tokens?.length || 0} tokens in wallet`);
      console.log(`🔍 [Helius] Looking for token mint: ${tokenMint.slice(0, 8)}...`);
      
      // Log first few tokens for debugging
      if (balances.tokens && balances.tokens.length > 0) {
        console.log(`🔍 [Helius] Sample tokens:`, balances.tokens.slice(0, 5).map(t => ({
          mint: t.mint.slice(0, 8) + '...',
          amount: t.amount,
          decimals: t.decimals
        })));
      }
      
      const token = balances.tokens?.find(
        t => t.mint.toLowerCase() === tokenMint.toLowerCase()
      );
      
      if (!token) {
        console.warn(`⚠️ [Helius] Token ${tokenMint.slice(0, 8)}... not found in wallet ${walletAddress.slice(0, 8)}...`);
        console.warn(`⚠️ [Helius] This could mean:`);
        console.warn(`   - Wallet doesn't hold this token`);
        console.warn(`   - Token mint address mismatch`);
        console.warn(`   - Token was sold/transferred`);
        console.warn(`   - Token is in an Associated Token Account that Helius doesn't detect`);
        return { amount: 0, rawAmount: "0" };
      }
      
      const amount = parseInt(token.amount) / Math.pow(10, token.decimals);
      console.log(`✅ [Helius] Found token: ${amount.toFixed(4)} tokens (raw: ${token.amount}, decimals: ${token.decimals})`);
      
      return { amount, rawAmount: token.amount };
    } catch (error) {
      console.error(`❌ [Helius] Error fetching wallet token value:`, error);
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
