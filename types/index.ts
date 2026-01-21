export interface TeamMember {
  id: string;
  name: string;
  capital: number; // in SOL
}

export interface Wallet {
  id: string;
  address: string;
  label: string; // "Dev Wallet", "Bundle 1", etc.
  type: string; // Predefined: "dev", "bundle", "volume", "holder", "team" or custom
}

export interface Launch {
  id: string;
  tokenContract: string;
  tokenTicker?: string; // Auto-filled from Helius
  tokenName?: string; // Auto-filled from Helius
  tokenLogo?: string; // Token logo URL
  walletIds: string[]; // References to Wallet IDs
  launchedAt: Date;
  status: "active" | "closed";
  
  // Cached P&L (recalculated every 60s)
  cachedPnL?: LaunchPnL;
  lastUpdated?: Date;
}

export interface WalletBalance {
  walletId: string;
  tokenContract: string;
  balance: number;
  valueUSD: number;
}

export interface WalletPnL {
  walletId: string;
  walletAddress: string;
  tokenContract: string;
  
  // Transaction history totals
  totalSOLSpent: number;        // Sum of all buys
  totalSOLReceived: number;     // Sum of all sells
  buyTransactionCount: number;
  sellTransactionCount: number;
  
  // Current holdings
  currentTokenAmount: number;   // Tokens still in wallet
  currentTokenValueSOL: number; // currentTokenAmount × tokenPrice (in SOL)
  
  // P&L breakdown
  realizedPnL: number;          // totalReceived - totalSpent
  unrealizedPnL: number;        // currentValue (what you could sell for now)
  totalPnL: number;             // realized + unrealized
  totalPnLPercentage: number;   // (totalPnL / totalSpent) × 100
  roiMultiple: number;          // totalValue / totalSpent (2x, 5x, etc)
}

export interface LaunchPnL {
  launchId: string;
  tokenContract: string;
  
  // Aggregated from all wallets
  totalSOLSpent: number;
  totalSOLReceived: number;
  totalCurrentValueSOL: number;
  
  // P&L
  totalRealizedPnL: number;
  totalUnrealizedPnL: number;
  totalPnL: number;
  totalPnLPercentage: number;
  roiMultiple: number;
  
  // Wallet breakdown
  walletPnLs: WalletPnL[];
  
  // Metadata
  calculatedAt: Date;
}

export interface GlobalPnL {
  totalCapital: number;
  totalValue: number;
  totalPnL: number;
  totalPnLPercentage: number;
  numberOfLaunches: number;
}
