"use client";

import { LayoutDashboard, Wallet, BarChart3 } from "lucide-react";
import { Logo } from "./Logo";
import { SidebarItem } from "./SidebarItem";

interface SidebarProps {
  onItemClick?: () => void; // Pour fermer le drawer sur mobile
}

export function Sidebar({ onItemClick }: SidebarProps) {
  return (
    <aside className="fixed left-0 top-0 h-screen w-[200px] lg:w-[200px] bg-[#0a0a0f]/80 backdrop-blur-2xl border-r border-indigo-500/20 z-40 flex flex-col">
      {/* Logo Section */}
      <div className="px-4 py-3 lg:py-4 border-b border-indigo-500/20">
        <Logo showText={false} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <SidebarItem
          href="/dashboard"
          icon={LayoutDashboard}
          label="Dashboard"
          onClick={onItemClick}
        />
        <SidebarItem
          href="/wallets"
          icon={Wallet}
          label="Wallets"
          onClick={onItemClick}
        />
        {/* Future: Stats, Settings, etc. */}
      </nav>

      {/* Footer (optional) */}
      <div className="px-4 py-3 border-t border-indigo-500/20">
        <div className="text-xs text-indigo-200/50 text-center">
          v1.0
        </div>
      </div>
    </aside>
  );
}
