import type {
  BirdeyeWalletResponse,
  BirdeyePriceResponse,
  BirdeyeWalletToken,
} from "./types";

const BIRDEYE_BASE_URL = "https://public-api.birdeye.so";
const MOCK_MODE = !process.env.NEXT_PUBLIC_BIRDEYE_API_KEY;

class BirdeyeClient {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_BIRDEYE_API_KEY || "";
  }

  private async fetchBirdeye(endpoint: string): Promise<any> {
    if (MOCK_MODE) {
      console.log("🦅 Birdeye API (MOCK MODE):", endpoint);
      return this.getMockResponse(endpoint);
    }

    const response = await fetch(`${BIRDEYE_BASE_URL}${endpoint}`, {
      headers: {
        "X-API-KEY": this.apiKey,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Birdeye API error: ${response.statusText}`);
    }

    return response.json();
  }

  // Mock responses for development
  private getMockResponse(endpoint: string): any {
    if (endpoint.includes("/wallet/token_list")) {
      return {
        success: true,
        data: {
          wallet: "mockWallet",
          items: [
            {
              address: "mockToken",
              name: "Mock Token",
              symbol: "MOCK",
              decimals: 9,
              balance: 1000000000,
              uiAmount: 1000,
              valueUsd: Math.random() * 10000 + 5000, // Random value between 5k-15k
            },
          ],
        },
      };
    }

    if (endpoint.includes("/defi/multi_price")) {
      return {
        success: true,
        data: {
          mockToken: {
            address: "mockToken",
            value: Math.random() * 10 + 5, // Random price $5-15
            updateUnixTime: Date.now(),
          },
        },
      };
    }

    return { success: false };
  }

  async getWalletBalance(
    walletAddress: string,
    tokenAddress: string
  ): Promise<number> {
    try {
      const response: BirdeyeWalletResponse = await this.fetchBirdeye(
        `/v1/wallet/token_list?wallet=${walletAddress}`
      );

      if (!response.success) {
        return 0;
      }

      const token = response.data.items.find(
        (item) => item.address === tokenAddress
      );

      return token?.valueUsd || 0;
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      return 0;
    }
  }

  async getMultiWalletBalances(
    walletAddresses: string[],
    tokenAddress: string
  ): Promise<Map<string, number>> {
    const balances = new Map<string, number>();

    // Fetch all balances in parallel
    const promises = walletAddresses.map(async (address) => {
      const balance = await this.getWalletBalance(address, tokenAddress);
      return { address, balance };
    });

    const results = await Promise.all(promises);

    results.forEach(({ address, balance }) => {
      balances.set(address, balance);
    });

    return balances;
  }

  async getTokenPrice(tokenAddress: string): Promise<number> {
    try {
      const response: BirdeyePriceResponse = await this.fetchBirdeye(
        `/defi/multi_price?list_address=${tokenAddress}`
      );

      if (!response.success) {
        return 0;
      }

      return response.data[tokenAddress]?.value || 0;
    } catch (error) {
      console.error("Error fetching token price:", error);
      return 0;
    }
  }
}

// Singleton instance
export const birdeyeClient = new BirdeyeClient();
