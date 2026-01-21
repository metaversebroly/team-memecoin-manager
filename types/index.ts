export interface Wallet {
  id: string;
  address: string;
  label: string; // "Dev Wallet", "Bundle 1", etc.
}

export interface Launch {
  id: string;
  tokenName: string;
  tokenContract: string;
  walletIds: string[]; // References to Wallet IDs
  initialCapital: number;
  launchDate: Date;
  status: "active" | "closed";
  currentValue?: number; // Cached from API
  lastUpdated?: Date;
}

export interface WalletBalance {
  walletId: string;
  tokenContract: string;
  balance: number;
  valueUSD: number;
}

export interface LaunchPnL {
  launchId: string;
  currentValue: number;
  pnl: number;
  pnlPercentage: number;
}

export interface GlobalPnL {
  totalCapital: number;
  totalValue: number;
  totalPnL: number;
  totalPnLPercentage: number;
  numberOfLaunches: number;
}
