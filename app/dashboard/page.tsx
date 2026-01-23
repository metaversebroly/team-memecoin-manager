"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { TrendingUp, Plus, RefreshCw } from "lucide-react";
import { LaunchesTable } from "@/components/dashboard/LaunchesTable";
import { OverviewCards } from "@/components/dashboard/OverviewCards";
import { AddLaunchModal } from "@/components/dashboard/AddLaunchModal";
import { migrateLocalStorageToSupabase, isMigrationDone } from "@/lib/migration/localStorage-to-supabase";
import { useQueryClient } from "@tanstack/react-query";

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
    setMigrationDone 
  } = useStore();
  const [showAddLaunch, setShowAddLaunch] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);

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
      ]);
    };

    if (isSetupComplete) {
      initializeData();
    }
  }, [isSetupComplete, migrationDone, setMigrationDone, loadTeamMembers, loadWallets, loadLaunches]);

  useEffect(() => {
    if (!isSetupComplete) {
      router.push("/setup");
    }
  }, [isSetupComplete, router]);

  const handleRefreshPnL = async () => {
    setIsRefreshing(true);
    try {
      console.log("🔄 Starting P&L calculation...");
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
    } catch (error) {
      console.error("❌ Error refreshing P&L:", error);
      alert("Failed to refresh P&L. Please try again.");
    } finally {
      setIsRefreshing(false);
    }
  };

  if (!isSetupComplete) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Team Memecoin Manager</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshPnL}
              disabled={isRefreshing || isMigrating}
              title="Refresh P&L calculations"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              {isRefreshing ? "Refreshing..." : "Refresh P&L"}
            </Button>
            <Button onClick={() => setShowAddLaunch(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Launch
            </Button>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Migration indicator */}
        {isMigrating && (
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 text-center">
            <p className="text-sm text-blue-400">
              Migrating data from localStorage to Supabase...
            </p>
          </div>
        )}

        {/* Overview Cards */}
        <OverviewCards />

        {/* Launches Table */}
        <Card>
          <CardHeader>
            <CardTitle>Token Launches</CardTitle>
          </CardHeader>
          <CardContent>
            {launches.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <p className="text-muted-foreground">No launches yet</p>
                <Button onClick={() => setShowAddLaunch(true)}>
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
    </div>
  );
}
