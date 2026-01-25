"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { Plus } from "lucide-react";
import { LaunchesTable } from "@/components/dashboard/LaunchesTable";
import { GlobalMetrics } from "@/components/dashboard/GlobalMetrics";
import { PerformanceAnalytics } from "@/components/dashboard/PerformanceAnalytics";
import { AddLaunchModal } from "@/components/dashboard/AddLaunchModal";
import { migrateLocalStorageToSupabase, isMigrationDone } from "@/lib/migration/localStorage-to-supabase";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/useToast";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { DashboardHeader } from "@/components/layout/DashboardHeader";

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { 
    isSetupComplete, 
    launches, 
    loadLaunches, 
    loadWallets, 
    loadTeamMembers,
    migrationDone,
    setMigrationDone,
    loadSolPrice,
    checkSetupComplete
  } = useStore();
  const [showAddLaunch, setShowAddLaunch] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const { toast, ToastProvider } = useToast();

  // Migration and data loading on mount
  useEffect(() => {
    const initializeData = async () => {
      // Run migration if not done
      if (!migrationDone && !isMigrationDone()) {
        setIsMigrating(true);
        try {
          await migrateLocalStorageToSupabase();
          setMigrationDone();
        } catch (error) {
          console.error("Migration error:", error);
        } finally {
          setIsMigrating(false);
        }
      }

      // Load data from Supabase
      await Promise.all([
        loadTeamMembers(),
        loadWallets(),
        loadLaunches(),
        loadSolPrice(), // Load dynamic SOL price
      ]);
    };

    if (isSetupComplete) {
      initializeData();
    }
  }, [isSetupComplete, migrationDone, setMigrationDone, loadTeamMembers, loadWallets, loadLaunches, loadSolPrice]);

  useEffect(() => {
    const checkSetup = async () => {
      // Check setup status but don't redirect if user has already completed setup
      // (they might have deleted all wallets but should still be able to access dashboard)
      await checkSetupComplete();
    };
    checkSetup();
  }, [checkSetupComplete]);

  const handleRefreshPnL = async () => {
    setIsRefreshing(true);
    try {
      console.log("🔄 Starting P&L calculation...");
      
      // Refresh SOL price first
      await loadSolPrice();
      
      const response = await fetch("/api/pnl/refresh", {
        method: "POST",
      });
      
      if (!response.ok) {
        throw new Error("Failed to refresh P&L");
      }

      const result = await response.json();
      console.log("✅ P&L calculation complete:", result);

      // Reload launches to get updated data
      await loadLaunches();
      
      // Force refetch stats immediately (don't just invalidate)
      await queryClient.refetchQueries({ queryKey: ["stats"] });
      
      console.log("✅ Stats refreshed");
      
      toast({
        title: "P&L Refreshed",
        description: "All P&L calculations have been updated successfully.",
        variant: "success",
      });
    } catch (error) {
      console.error("❌ Error refreshing P&L:", error);
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh P&L. Please try again.",
        variant: "error",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  if (!isSetupComplete) {
    return null;
  }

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
          onRefreshClick={handleRefreshPnL}
          onAddLaunchClick={() => setShowAddLaunch(true)}
          isRefreshing={isRefreshing}
          isMigrating={isMigrating}
          onMenuClick={() => setMobileDrawerOpen(true)}
        />

        {/* Dashboard Content */}
        <main className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Migration indicator */}
        {isMigrating && (
          <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-3 sm:p-4 text-center backdrop-blur-sm">
            <p className="text-xs sm:text-sm text-indigo-300">
              Migrating data from localStorage to Supabase...
            </p>
          </div>
        )}

        {/* Global Metrics */}
        <GlobalMetrics />

        {/* Performance Analytics */}
        <PerformanceAnalytics />

        {/* Launches Table */}
        <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
          <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
            <CardTitle className="text-xl sm:text-2xl font-bold text-white">Token Launches</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 sm:pt-6 px-2 sm:px-4 lg:px-6">
            {launches.length === 0 ? (
              <div className="text-center py-8 sm:py-12 space-y-4">
                <p className="text-indigo-200/70 text-base sm:text-lg">No launches yet</p>
                <Button 
                  onClick={() => setShowAddLaunch(true)} 
                  size="lg"
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Launch
                </Button>
              </div>
            ) : (
              <LaunchesTable />
            )}
          </CardContent>
        </Card>
        </main>

        {/* Add Launch Modal */}
        <AddLaunchModal open={showAddLaunch} onClose={() => setShowAddLaunch(false)} />
        
        {/* Toast Provider */}
        <ToastProvider />
      </div>
    </div>
  );
}
