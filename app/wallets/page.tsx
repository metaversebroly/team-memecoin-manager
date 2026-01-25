"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { WalletsBreakdown } from "@/components/dashboard/WalletsBreakdown";
import { Wallet, ArrowLeft, Plus } from "lucide-react";
import { migrateLocalStorageToSupabase, isMigrationDone } from "@/lib/migration/localStorage-to-supabase";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { AddWalletModal } from "@/components/dashboard/AddWalletModal";

export default function WalletsPage() {
  const router = useRouter();
  const { 
    isSetupComplete, 
    loadWallets,
    migrationDone,
    setMigrationDone,
    addWallet,
  } = useStore();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [showAddWalletModal, setShowAddWalletModal] = useState(false);

  // Migration and data loading on mount
  useEffect(() => {
    const initializeData = async () => {
      // Run migration if not done
      if (!migrationDone && !isMigrationDone()) {
        try {
          await migrateLocalStorageToSupabase();
          setMigrationDone();
        } catch (error) {
          console.error("Migration error:", error);
        }
      }

      // Load wallets
      await loadWallets();
    };

    initializeData();
  }, [migrationDone, setMigrationDone, loadWallets]);

  // Check setup status but don't redirect if user has already completed setup
  // (they might have deleted all wallets but should still be able to manage wallets)
  useEffect(() => {
    const checkSetup = async () => {
      const { checkSetupComplete } = useStore.getState();
      await checkSetupComplete();
    };
    checkSetup();
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0a0a0f]">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -left-1/2 w-[200%] h-[200%] bg-gradient-to-br from-purple-500/10 via-indigo-500/10 to-blue-500/10 animate-pulse" />
        <div className="absolute top-1/2 -right-1/2 w-[200%] h-[200%] bg-gradient-to-tl from-cyan-500/10 via-purple-500/10 to-pink-500/10 animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f110_1px,transparent_1px),linear-gradient(to_bottom,#6366f110_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* Sidebar (Desktop) */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer */}
      <MobileDrawer open={mobileDrawerOpen} onClose={() => setMobileDrawerOpen(false)} />

      {/* Main Content Area */}
      <div className="relative z-10 lg:ml-[200px]">
        {/* Header */}
        <DashboardHeader
          showAddLaunch={false}
          onMenuClick={() => setMobileDrawerOpen(true)}
        />

        {/* Content */}
        <main className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
          {/* Page Title */}
          <div className="mb-4 sm:mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Wallet className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" />
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Wallets Breakdown
                </h1>
              </div>
              <Button
                onClick={() => setShowAddWalletModal(true)}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50"
              >
                <Plus className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Add Wallet</span>
                <span className="sm:hidden">Add</span>
              </Button>
            </div>
            <p className="text-sm text-indigo-200/70">
              View P&L performance across all wallets and launches
            </p>
          </div>

          {/* Wallets Table */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
            <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
              <CardTitle className="text-lg sm:text-xl font-bold text-white">All Wallets</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6 px-2 sm:px-4 lg:px-6">
              <WalletsBreakdown />
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Add Wallet Modal */}
      <AddWalletModal
        open={showAddWalletModal}
        onClose={() => setShowAddWalletModal(false)}
      />
    </div>
  );
}
