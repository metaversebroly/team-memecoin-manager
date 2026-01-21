export interface BirdeyeTokenPrice {
  address: string;
  value: number;
  updateUnixTime: number;
}

export interface BirdeyeWalletToken {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  balance: number;
  uiAmount: number;
  valueUsd: number;
}

export interface BirdeyeWalletResponse {
  success: boolean;
  data: {
    wallet: string;
    items: BirdeyeWalletToken[];
  };
}

export interface BirdeyePriceResponse {
  success: boolean;
  data: {
    [tokenAddress: string]: BirdeyeTokenPrice;
  };
}
