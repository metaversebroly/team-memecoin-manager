"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { Settings, Info, Code, Database, Zap } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { migrateLocalStorageToSupabase, isMigrationDone } from "@/lib/migration/localStorage-to-supabase";

export default function SettingsPage() {
  const { 
    migrationDone,
    setMigrationDone,
  } = useStore();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Migration check on mount
  useEffect(() => {
    const initializeData = async () => {
      if (!migrationDone && !isMigrationDone()) {
        try {
          await migrateLocalStorageToSupabase();
          setMigrationDone();
        } catch (error) {
          console.error("Migration error:", error);
        }
      }
    };
    initializeData();
  }, [migrationDone, setMigrationDone]);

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
            <div className="flex items-center gap-3 mb-2">
              <Settings className="h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" />
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Settings
              </h1>
            </div>
            <p className="text-sm text-indigo-200/70">
              Application settings and information
            </p>
          </div>

          {/* App Information Card */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl mb-4">
            <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
              <CardTitle className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Info className="h-5 w-5 text-indigo-400" />
                App Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 pb-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-indigo-500/10">
                  <span className="text-sm text-indigo-200/70">Version</span>
                  <span className="text-sm font-semibold text-white">v1.0</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-indigo-500/10">
                  <span className="text-sm text-indigo-200/70">Status</span>
                  <span className="text-sm font-semibold text-green-400">Active</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-indigo-200/70">Database</span>
                  <span className="text-sm font-semibold text-white">Supabase</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tech Stack Card */}
          <Card className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl">
            <CardHeader className="border-b border-indigo-500/20 px-4 sm:px-6 py-4">
              <CardTitle className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Code className="h-5 w-5 text-indigo-400" />
                Tech Stack
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6 px-4 sm:px-6 pb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0a0a0f]/50 border border-indigo-500/10">
                  <Zap className="h-5 w-5 text-purple-400" />
                  <div>
                    <div className="text-sm font-semibold text-white">Next.js 14</div>
                    <div className="text-xs text-indigo-200/60">React Framework</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0a0a0f]/50 border border-indigo-500/10">
                  <Database className="h-5 w-5 text-blue-400" />
                  <div>
                    <div className="text-sm font-semibold text-white">Supabase</div>
                    <div className="text-xs text-indigo-200/60">PostgreSQL Database</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0a0a0f]/50 border border-indigo-500/10">
                  <Zap className="h-5 w-5 text-green-400" />
                  <div>
                    <div className="text-sm font-semibold text-white">Helius API</div>
                    <div className="text-xs text-indigo-200/60">On-chain Data</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0a0a0f]/50 border border-indigo-500/10">
                  <Zap className="h-5 w-5 text-pink-400" />
                  <div>
                    <div className="text-sm font-semibold text-white">DexScreener</div>
                    <div className="text-xs text-indigo-200/60">Token Prices</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
