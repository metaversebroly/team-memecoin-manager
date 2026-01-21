import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Wallet, Launch } from "@/types";

interface StoreState {
  // Data
  wallets: Wallet[];
  launches: Launch[];
  isSetupComplete: boolean;

  // Wallet actions
  addWallet: (wallet: Wallet) => void;
  removeWallet: (id: string) => void;
  updateWallet: (id: string, data: Partial<Wallet>) => void;

  // Launch actions
  addLaunch: (launch: Launch) => void;
  updateLaunch: (id: string, data: Partial<Launch>) => void;
  removeLaunch: (id: string) => void;

  // Setup
  completeSetup: () => void;
  resetStore: () => void;
}

const initialState = {
  wallets: [],
  launches: [],
  isSetupComplete: false,
};

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      ...initialState,

      // Wallet actions
      addWallet: (wallet) =>
        set((state) => ({
          wallets: [...state.wallets, wallet],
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

      resetStore: () => set(initialState),
    }),
    {
      name: "memecoin-manager-storage",
      // Serialize dates properly
      partialize: (state) => ({
        wallets: state.wallets,
        launches: state.launches.map((l) => ({
          ...l,
          launchDate: l.launchDate.toISOString(),
          lastUpdated: l.lastUpdated?.toISOString(),
        })),
        isSetupComplete: state.isSetupComplete,
      }),
    }
  )
);
