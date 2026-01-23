import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Wallet, Launch, TeamMember } from "@/types";

interface StoreState {
  // UI State (persisted in localStorage)
  isSetupComplete: boolean;
  solPriceUSD: number; // Current SOL price for conversions

  // Data (loaded from Supabase, cached locally)
  teamMembers: TeamMember[];
  wallets: Wallet[];
  launches: Launch[];

  // Loading states
  isLoading: boolean;
  migrationDone: boolean;

  // Team member actions (API calls)
  addTeamMember: (member: Omit<TeamMember, "id">) => Promise<void>;
  removeTeamMember: (id: string) => Promise<void>;
  updateTeamMember: (id: string, data: Partial<TeamMember>) => Promise<void>;
  loadTeamMembers: () => Promise<void>;

  // Wallet actions (API calls)
  addWallet: (wallet: Omit<Wallet, "id">) => Promise<void>;
  addWallets: (wallets: Omit<Wallet, "id">[]) => Promise<void>; // Bulk add
  removeWallet: (id: string) => Promise<void>;
  updateWallet: (id: string, data: Partial<Wallet>) => Promise<void>;
  loadWallets: () => Promise<void>;

  // Launch actions (API calls)
  addLaunch: (launch: Omit<Launch, "id"> & { walletIds: string[] }) => Promise<void>;
  updateLaunch: (id: string, data: Partial<Launch>) => Promise<void>;
  removeLaunch: (id: string) => Promise<void>;
  loadLaunches: () => Promise<void>;

  // Setup
  completeSetup: () => void;
  setSolPrice: (price: number) => void;
  setMigrationDone: () => void;
  resetStore: () => void;
}

const initialState = {
  teamMembers: [],
  wallets: [],
  launches: [],
  isSetupComplete: false,
  solPriceUSD: 128, // Fixed SOL price
  isLoading: false,
  migrationDone: false,
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Team member actions
      loadTeamMembers: async () => {
        try {
          const response = await fetch("/api/team-members");
          if (!response.ok) throw new Error("Failed to load team members");
          const data = await response.json();
          set({ teamMembers: data });
        } catch (error) {
          console.error("Error loading team members:", error);
        }
      },

      addTeamMember: async (member) => {
        try {
          const response = await fetch("/api/team-members", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(member),
          });
          if (!response.ok) throw new Error("Failed to add team member");
          const newMember = await response.json();
          set((state) => ({
            teamMembers: [...state.teamMembers, newMember],
          }));
        } catch (error) {
          console.error("Error adding team member:", error);
          throw error;
        }
      },

      removeTeamMember: async (id) => {
        try {
          const response = await fetch(`/api/team-members/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to remove team member");
          set((state) => ({
            teamMembers: state.teamMembers.filter((m) => m.id !== id),
          }));
        } catch (error) {
          console.error("Error removing team member:", error);
          throw error;
        }
      },

      updateTeamMember: async (id, data) => {
        try {
          const response = await fetch(`/api/team-members/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (!response.ok) throw new Error("Failed to update team member");
          const updated = await response.json();
          set((state) => ({
            teamMembers: state.teamMembers.map((m) =>
              m.id === id ? updated : m
            ),
          }));
        } catch (error) {
          console.error("Error updating team member:", error);
          throw error;
        }
      },

      // Wallet actions
      loadWallets: async () => {
        try {
          const response = await fetch("/api/wallets");
          if (!response.ok) throw new Error("Failed to load wallets");
          const data = await response.json();
          set({ wallets: data });
        } catch (error) {
          console.error("Error loading wallets:", error);
        }
      },

      addWallet: async (wallet) => {
        try {
          const response = await fetch("/api/wallets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(wallet),
          });
          if (!response.ok) throw new Error("Failed to add wallet");
          const newWallet = await response.json();
          set((state) => ({
            wallets: [...state.wallets, newWallet],
          }));
        } catch (error) {
          console.error("Error adding wallet:", error);
          throw error;
        }
      },

      addWallets: async (wallets) => {
        try {
          const response = await fetch("/api/wallets/bulk", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ wallets }),
          });
          if (!response.ok) throw new Error("Failed to add wallets");
          const result = await response.json();
          set((state) => ({
            wallets: [...state.wallets, ...result.wallets],
          }));
        } catch (error) {
          console.error("Error adding wallets:", error);
          throw error;
        }
      },

      removeWallet: async (id) => {
        try {
          const response = await fetch(`/api/wallets/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to remove wallet");
          set((state) => ({
            wallets: state.wallets.filter((w) => w.id !== id),
          }));
        } catch (error) {
          console.error("Error removing wallet:", error);
          throw error;
        }
      },

      updateWallet: async (id, data) => {
        try {
          const response = await fetch(`/api/wallets/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (!response.ok) throw new Error("Failed to update wallet");
          const updated = await response.json();
          set((state) => ({
            wallets: state.wallets.map((w) => (w.id === id ? updated : w)),
          }));
        } catch (error) {
          console.error("Error updating wallet:", error);
          throw error;
        }
      },

      // Launch actions
      loadLaunches: async () => {
        try {
          const response = await fetch("/api/launches");
          if (!response.ok) throw new Error("Failed to load launches");
          const data = await response.json();
          set({ launches: data });
        } catch (error) {
          console.error("Error loading launches:", error);
        }
      },

      addLaunch: async (launchData) => {
        try {
          const response = await fetch("/api/launches", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tokenContract: launchData.tokenContract,
              tokenTicker: launchData.tokenTicker,
              tokenName: launchData.tokenName,
              tokenLogo: launchData.tokenLogo,
              walletIds: launchData.walletIds,
              launchedAt: launchData.launchedAt instanceof Date 
                ? launchData.launchedAt.toISOString() 
                : launchData.launchedAt,
              status: launchData.status || "active",
            }),
          });
          if (!response.ok) throw new Error("Failed to add launch");
          const newLaunch = await response.json();
          set((state) => ({
            launches: [...state.launches, newLaunch],
          }));
        } catch (error) {
          console.error("Error adding launch:", error);
          throw error;
        }
      },

      updateLaunch: async (id, data) => {
        try {
          const response = await fetch(`/api/launches/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...data,
              launchedAt: data.launchedAt instanceof Date 
                ? data.launchedAt.toISOString() 
                : data.launchedAt,
            }),
          });
          if (!response.ok) throw new Error("Failed to update launch");
          const updated = await response.json();
          set((state) => ({
            launches: state.launches.map((l) => (l.id === id ? updated : l)),
          }));
        } catch (error) {
          console.error("Error updating launch:", error);
          throw error;
        }
      },

      removeLaunch: async (id) => {
        try {
          const response = await fetch(`/api/launches/${id}`, {
            method: "DELETE",
          });
          if (!response.ok) throw new Error("Failed to remove launch");
          set((state) => ({
            launches: state.launches.filter((l) => l.id !== id),
          }));
        } catch (error) {
          console.error("Error removing launch:", error);
          throw error;
        }
      },

      // Setup
      completeSetup: () => set({ isSetupComplete: true }),
      setSolPrice: (price) => set({ solPriceUSD: price }),
      setMigrationDone: () => set({ migrationDone: true }),
      resetStore: () => set(initialState),
    }),
    {
      name: "memecoin-manager-storage",
      version: 3, // Increment version for Supabase migration
      // Only persist UI state, not data (data comes from Supabase)
      partialize: (state) => ({
        isSetupComplete: state.isSetupComplete,
        solPriceUSD: state.solPriceUSD,
        migrationDone: state.migrationDone,
      }),
    }
  )
);
