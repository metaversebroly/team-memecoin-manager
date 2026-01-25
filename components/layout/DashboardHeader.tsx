"use client";

import { Button } from "@/components/ui/button";
import { Plus, RefreshCw, Menu, Wallet } from "lucide-react";
import Link from "next/link";
import { Logo } from "./Logo";

interface DashboardHeaderProps {
  onRefreshClick?: () => void;
  onAddLaunchClick?: () => void;
  isRefreshing?: boolean;
  isMigrating?: boolean;
  onMenuClick?: () => void; // Pour ouvrir le drawer sur mobile
  showAddLaunch?: boolean; // Afficher le bouton "New Launch"
}

export function DashboardHeader({
  onRefreshClick,
  onAddLaunchClick,
  isRefreshing = false,
  isMigrating = false,
  onMenuClick,
  showAddLaunch = true,
}: DashboardHeaderProps) {
  return (
    <header className="border-b border-indigo-500/20 bg-[#0a0a0f]/80 backdrop-blur-2xl sticky top-0 z-30">
      <div className="px-4 py-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
        {/* Left: Logo + Hamburger (mobile) */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Hamburger menu (mobile only) */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="lg:hidden h-8 w-8 text-indigo-300 hover:text-white hover:bg-indigo-500/20"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          {/* Logo (visible sur desktop, caché sur mobile car dans sidebar) */}
          <div className="hidden lg:block">
            <Logo showText={true} size="sm" />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <Link href="/wallets">
            <Button
              variant="outline"
              size="sm"
              title="View wallets breakdown"
              className="border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-500/20 hover:border-indigo-500/50 backdrop-blur-sm text-xs sm:text-sm"
            >
              <Wallet className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Wallets</span>
            </Button>
          </Link>
          {onRefreshClick && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefreshClick}
              disabled={isRefreshing || isMigrating}
              title="Refresh P&L calculations"
              className="border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-500/20 hover:border-indigo-500/50 backdrop-blur-sm text-xs sm:text-sm flex-1 sm:flex-initial"
            >
              <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{isRefreshing ? "Refreshing..." : "Refresh P&L"}</span>
              <span className="sm:hidden">{isRefreshing ? "..." : "Refresh"}</span>
            </Button>
          )}
          {showAddLaunch && onAddLaunchClick && (
            <Button 
              onClick={onAddLaunchClick} 
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50 text-xs sm:text-sm flex-1 sm:flex-initial"
            >
              <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">New Launch</span>
              <span className="sm:hidden">New</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
