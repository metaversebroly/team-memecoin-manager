// DexScreener API Client
// Free API for Solana token prices and metadata - No auth required

// Cache for token prices (5 minutes)
const tokenPriceCache = new Map<string, { price: number; timestamp: number }>();
const TOKEN_PRICE_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface DexScreenerPair {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  quoteToken: {
    address: string;
    name: string;
    symbol: string;
  };
  priceNative: string;
  priceUsd: string;
  liquidity: {
    usd: number;
    base: number;
    quote: number;
  };
  fdv: number;
  marketCap: number;
  pairCreatedAt: number;
  info?: {
    imageUrl?: string;
    websites?: { label: string; url: string }[];
    socials?: { type: string; url: string }[];
  };
}

interface DexScreenerResponse {
  schemaVersion: string;
  pairs: DexScreenerPair[] | null;
}

/**
 * Get token price in USD from DexScreener
 * Returns price from highest liquidity pair
 * Uses cache to avoid excessive API calls
 */
export async function getTokenPrice(mintAddress: string): Promise<number> {
  // Check cache first
  const cached = tokenPriceCache.get(mintAddress);
  if (cached && Date.now() - cached.timestamp < TOKEN_PRICE_CACHE_DURATION) {
    return cached.price;
  }

  try {
    const url = `https://api.dexscreener.com/latest/dex/tokens/${mintAddress}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.warn(`⚠️ DexScreener API error: ${response.statusText}`);
      return cached?.price || 0; // Return cached value if available
    }
    
    const data: DexScreenerResponse = await response.json();
    
    if (!data.pairs || data.pairs.length === 0) {
      console.warn(`⚠️ No trading pairs found for token: ${mintAddress}`);
      return cached?.price || 0; // Return cached value if available
    }
    
    // Get highest liquidity pair (most accurate price)
    const bestPair = data.pairs.sort((a, b) => 
      (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0)
    )[0];
    
    const price = parseFloat(bestPair.priceUsd);
    
    if (isNaN(price)) {
      console.warn(`⚠️ Invalid price for token: ${mintAddress}`);
      return cached?.price || 0; // Return cached value if available
    }
    
    // Update cache
    tokenPriceCache.set(mintAddress, {
      price,
      timestamp: Date.now(),
    });
    
    console.log(`💰 Token price: $${price.toFixed(8)} (Liquidity: $${bestPair.liquidity?.usd?.toLocaleString() || 0})`);
    
    return price;
  } catch (error) {
    console.error(`❌ Error fetching token price from DexScreener:`, error);
    return cached?.price || 0; // Return cached value if available
  }
}

/**
 * Get token metadata (name, symbol, logo) from DexScreener
 */
export async function getTokenMetadata(mintAddress: string): Promise<{
  name: string;
  symbol: string;
  logo: string;
} | null> {
  try {
    const url = `https://api.dexscreener.com/latest/dex/tokens/${mintAddress}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      return null;
    }
    
    const data: DexScreenerResponse = await response.json();
    
    if (!data.pairs || data.pairs.length === 0) {
      return null;
    }
    
    const bestPair = data.pairs[0];
    
    return {
      name: bestPair.baseToken.name,
      symbol: bestPair.baseToken.symbol,
      logo: bestPair.info?.imageUrl || ''
    };
  } catch (error) {
    console.error(`❌ Error fetching token metadata from DexScreener:`, error);
    return null;
  }
}

/**
 * Get multiple token prices at once
 */
export async function getMultipleTokenPrices(
  mintAddresses: string[]
): Promise<Map<string, number>> {
  const priceMap = new Map<string, number>();
  
  // DexScreener doesn't have bulk endpoint, fetch sequentially with delay
  for (const mint of mintAddresses) {
    const price = await getTokenPrice(mint);
    priceMap.set(mint, price);
    
    // Small delay to avoid rate limiting (optional)
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return priceMap;
}

// Cache for SOL price (5 minutes)
let solPriceCache: { price: number; timestamp: number } | null = null;
const SOL_PRICE_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const FALLBACK_SOL_PRICE = 178; // Fallback if API fails

/**
 * Get SOL price in USD
 * Fetches dynamically from DexScreener using WSOL mint
 * Uses cache to avoid excessive API calls
 * Falls back to hardcoded value if API fails
 */
export async function getSolPrice(): Promise<number> {
  const WSOL_MINT = "So11111111111111111111111111111111111111112"; // Wrapped SOL
  
  // Check cache first
  if (solPriceCache && Date.now() - solPriceCache.timestamp < SOL_PRICE_CACHE_DURATION) {
    return solPriceCache.price;
  }
  
  try {
    const price = await getTokenPrice(WSOL_MINT);
    
    if (price > 0) {
      // Update cache
      solPriceCache = {
        price,
        timestamp: Date.now(),
      };
      console.log(`💰 SOL price: $${price.toFixed(2)}`);
      return price;
    }
    
    // If price is 0 or invalid, use fallback
    console.warn(`⚠️ SOL price fetch failed, using fallback: $${FALLBACK_SOL_PRICE}`);
    return FALLBACK_SOL_PRICE;
  } catch (error) {
    console.error(`❌ Error fetching SOL price, using fallback:`, error);
    return FALLBACK_SOL_PRICE;
  }
}
