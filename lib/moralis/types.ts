// Moralis API Response Types for Solana Token Swaps

export interface MoralisTokenSwap {
  transactionHash: string;
  transactionType: 'buy' | 'sell';
  transactionIndex: number;
  subCategory: string;
  blockTimestamp: string; // ISO format: "2026-01-25T07:28:41.000Z"
  blockNumber: number;
  walletAddress: string;
  pairAddress: string;
  pairLabel: string;
  exchangeAddress: string;
  exchangeName: string;
  exchangeLogo: string;
  baseToken: string;
  quoteToken: string;
  bought: {
    address: string;
    name: string;
    symbol: string;
    logo: string;
    amount: string; // String representation of amount
    usdPrice: number;
    usdAmount: number;
    tokenType: string;
  };
  sold: {
    address: string;
    name: string;
    symbol: string;
    logo: string;
    amount: string; // String representation of amount
    usdPrice: number;
    usdAmount: number;
    tokenType: string;
  };
  baseQuotePrice: string;
  totalValueUsd: number;
}

export interface MoralisSwapsResponse {
  cursor: string;
  page: number;
  pageSize: number;
  result: MoralisTokenSwap[];
}

// Re-export ParsedSwap from helius/types.ts for consistency
export interface ParsedSwap {
  type: 'buy' | 'sell';
  solAmount: number;
  tokenAmount: number;
  timestamp: number;
  signature: string;
}
