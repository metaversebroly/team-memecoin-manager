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

export default function DashboardPage() {
  const router = useRouter();
  const { isSetupComplete, launches } = useStore();
  const [showAddLaunch, setShowAddLaunch] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!isSetupComplete) {
      router.push("/setup");
    }
  }, [isSetupComplete, router]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Placeholder for refresh logic - will be implemented with React Query
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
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
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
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
