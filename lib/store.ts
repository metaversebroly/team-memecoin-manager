import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Wallet, Launch, TeamMember } from "@/types";

interface StoreState {
  // Data
  teamMembers: TeamMember[];
  wallets: Wallet[];
  launches: Launch[];
  isSetupComplete: boolean;
  solPriceUSD: number; // Current SOL price for conversions

  // Team member actions
  addTeamMember: (member: TeamMember) => void;
  removeTeamMember: (id: string) => void;
  updateTeamMember: (id: string, data: Partial<TeamMember>) => void;

  // Wallet actions
  addWallet: (wallet: Wallet) => void;
  addWallets: (wallets: Wallet[]) => void; // Bulk add
  removeWallet: (id: string) => void;
  updateWallet: (id: string, data: Partial<Wallet>) => void;

  // Launch actions
  addLaunch: (launch: Launch) => void;
  updateLaunch: (id: string, data: Partial<Launch>) => void;
  removeLaunch: (id: string) => void;

  // Setup
  completeSetup: () => void;
  setSolPrice: (price: number) => void;
  resetStore: () => void;
}

const initialState = {
  teamMembers: [],
  wallets: [],
  launches: [],
  isSetupComplete: false,
  solPriceUSD: 128, // Fixed SOL price
};

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      ...initialState,

      // Team member actions
      addTeamMember: (member) =>
        set((state) => ({
          teamMembers: [...state.teamMembers, member],
        })),

      removeTeamMember: (id) =>
        set((state) => ({
          teamMembers: state.teamMembers.filter((m) => m.id !== id),
        })),

      updateTeamMember: (id, data) =>
        set((state) => ({
          teamMembers: state.teamMembers.map((m) =>
            m.id === id ? { ...m, ...data } : m
          ),
        })),

      // Wallet actions
      addWallet: (wallet) =>
        set((state) => ({
          wallets: [...state.wallets, wallet],
        })),

      addWallets: (wallets) =>
        set((state) => ({
          wallets: [...state.wallets, ...wallets],
        })),

      removeWallet: (id) =>
        set((state) => ({
          wallets: state.wallets.filter((w) => w.id !== id),
        })),

      updateWallet: (id, data) =>
        set((state) => ({
          wallets: state.wallets.map((w) =>
            w.id === id ? { ...w, ...data } : w
          ),
        })),

      // Launch actions
      addLaunch: (launch) =>
        set((state) => ({
          launches: [...state.launches, launch],
        })),

      updateLaunch: (id, data) =>
        set((state) => ({
          launches: state.launches.map((l) =>
            l.id === id ? { ...l, ...data } : l
          ),
        })),

      removeLaunch: (id) =>
        set((state) => ({
          launches: state.launches.filter((l) => l.id !== id),
        })),

      // Setup
      completeSetup: () => set({ isSetupComplete: true }),

      setSolPrice: (price) => set({ solPriceUSD: price }),

      resetStore: () => set(initialState),
    }),
    {
      name: "memecoin-manager-storage",
      version: 2, // Increment version to force reset of old data
      // Serialize dates properly
      partialize: (state) => ({
        teamMembers: state.teamMembers,
        wallets: state.wallets,
        launches: state.launches.map((l) => ({
          ...l,
          launchedAt: l.launchedAt.toISOString(),
          lastUpdated: l.lastUpdated?.toISOString(),
        })),
        isSetupComplete: state.isSetupComplete,
        solPriceUSD: state.solPriceUSD,
      }),
    }
  )
);
