// Helius API Response Types

export interface HeliusTokenBalance {
  mint: string;
  amount: string;
  decimals: number;
  owner: string;
}

export interface HeliusNativeBalance {
  lamports: number;
  sol: number;
}

export interface HeliusBalanceResponse {
  nativeBalance: HeliusNativeBalance;
  tokens: HeliusTokenBalance[];
}

export interface HeliusTokenMetadata {
  account: string;
  onChainAccountInfo?: {
    accountInfo: {
      key: string;
      isSigner: boolean;
      isWritable: boolean;
      lamports: number;
      data: any;
      owner: string;
      executable: boolean;
      rentEpoch: number;
    };
  };
  onChainMetadata?: {
    metadata: {
      tokenStandard: string;
      key: string;
      updateAuthority: string;
      mint: string;
      data: {
        name: string;
        symbol: string;
        uri: string;
        sellerFeeBasisPoints: number;
        creators: any[];
      };
      primarySaleHappened: boolean;
      isMutable: boolean;
      editionNonce: number;
    };
  };
  offChainMetadata?: {
    metadata: {
      name: string;
      symbol: string;
      image: string;
      description: string;
      attributes: any[];
    };
  };
}

export interface HeliusTransaction {
  signature: string;
  timestamp: number;
  type: string;
  feePayer: string;
  fee: number;
  slot: number;
  
  // Token transfers
  tokenTransfers?: {
    fromUserAccount: string;
    toUserAccount: string;
    fromTokenAccount: string;
    toTokenAccount: string;
    tokenAmount: number;
    mint: string;
    tokenStandard: string;
  }[];
  
  // Native SOL transfers
  nativeTransfers?: {
    fromUserAccount: string;
    toUserAccount: string;
    amount: number;
  }[];
  
  // Account data
  accountData?: {
    account: string;
    nativeBalanceChange: number;
    tokenBalanceChanges: any[];
  }[];
  
  // Metadata
  description?: string;
  events?: any;
}

export interface ParsedSwap {
  type: 'buy' | 'sell';
  solAmount: number;
  tokenAmount: number;
  timestamp: number;
  signature: string;
}
