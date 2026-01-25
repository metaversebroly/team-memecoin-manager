"use client";

import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWalletsBreakdown } from "@/hooks/useWalletsBreakdown";
import { truncateAddress } from "@/lib/utils";
import { ChevronDown, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, Edit, Trash2 } from "lucide-react";
import { WalletLaunchesExpanded } from "./WalletLaunchesExpanded";
import { TableRowSkeleton } from "@/components/ui/loading-skeleton";
import { EditWalletModal } from "./EditWalletModal";
import { DeleteWalletModal } from "./DeleteWalletModal";

type SortField = "totalPnL" | "launchesCount" | "walletLabel";
type SortDirection = "asc" | "desc";

function WalletRow({ wallet }: { wallet: any }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  const totalPnLPercentage = wallet.totalSOLSpent > 0
    ? (wallet.totalPnL / wallet.totalSOLSpent) * 100
    : 0;
  const roiMultiple = wallet.totalSOLSpent > 0
    ? (wallet.totalSOLReceived + (wallet.totalUnrealizedPnL > 0 ? wallet.totalUnrealizedPnL : 0)) / wallet.totalSOLSpent
    : 0;

  return (
    <>
      <TableRow className="border-indigo-500/10 hover:bg-[#151520]/50 transition-colors">
        <TableCell className="font-medium text-white py-3 sm:py-4">
          <div className="font-semibold text-sm sm:text-base">{wallet.walletLabel}</div>
        </TableCell>
        <TableCell className="font-mono text-xs sm:text-sm text-indigo-200/70 py-3 sm:py-4">
          <div className="hidden sm:block">{truncateAddress(wallet.walletAddress, 4)}</div>
          <div className="sm:hidden">{truncateAddress(wallet.walletAddress, 2)}</div>
        </TableCell>
        <TableCell className="py-3 sm:py-4">
          <Badge 
            variant="outline" 
            className={`text-xs ${
              wallet.walletType === "dev"
                ? "bg-purple-500/20 text-purple-400 border-purple-500/30"
                : "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
            }`}
          >
            {wallet.walletType}
          </Badge>
        </TableCell>
        <TableCell className="text-right py-3 sm:py-4">
          <div className={`font-semibold text-xs sm:text-sm ${wallet.totalRealizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {wallet.totalRealizedPnL >= 0 ? '+' : ''}{wallet.totalRealizedPnL.toFixed(4)} SOL
          </div>
        </TableCell>
        <TableCell className="text-right py-3 sm:py-4">
          <div className={`font-semibold text-xs sm:text-sm ${wallet.totalUnrealizedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {wallet.totalUnrealizedPnL >= 0 ? '+' : ''}{wallet.totalUnrealizedPnL.toFixed(4)} SOL
          </div>
        </TableCell>
        <TableCell className="text-right py-3 sm:py-4">
          <div className={`font-bold text-sm sm:text-base ${wallet.totalPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {wallet.totalPnL >= 0 ? '+' : ''}{wallet.totalPnL.toFixed(4)} SOL
          </div>
          <div className="text-xs text-indigo-200/60 mt-0.5">
            {totalPnLPercentage.toFixed(2)}% | {roiMultiple.toFixed(2)}x
          </div>
        </TableCell>
        <TableCell className="text-center py-3 sm:py-4">
          <div className="text-sm text-indigo-200/80">{wallet.launchesCount}</div>
        </TableCell>
        <TableCell className="py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsExpanded(!isExpanded)} 
              className="flex items-center gap-1.5 text-xs sm:text-sm text-indigo-300 hover:text-white transition-colors group"
              disabled={wallet.launchesCount === 0}
            >
              {wallet.launchesCount > 0 ? (
                <>
                  {isExpanded ? (
                    <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4 group-hover:scale-110 transition-transform" />
                  ) : (
                    <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 group-hover:scale-110 transition-transform" />
                  )}
                  <span className="text-xs text-indigo-200/60 hidden sm:inline">View launches</span>
                </>
              ) : (
                <span className="text-xs text-indigo-200/40">No launches</span>
              )}
            </button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowEditModal(true)}
              title="Edit wallet"
              className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-300 hover:text-white hover:bg-indigo-500/20"
            >
              <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowDeleteModal(true)}
              title="Delete wallet"
              className="h-7 w-7 sm:h-8 sm:w-8 text-indigo-300 hover:text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && wallet.launchesCount > 0 && (
        <TableRow className="border-indigo-500/10">
          <TableCell colSpan={8} className="p-0 bg-[#0a0a0f]">
            <WalletLaunchesExpanded walletId={wallet.walletId} />
          </TableCell>
        </TableRow>
      )}
      <EditWalletModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        walletId={wallet.walletId}
        walletLabel={wallet.walletLabel}
        walletAddress={wallet.walletAddress}
        walletType={wallet.walletType}
      />
      <DeleteWalletModal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        walletId={wallet.walletId}
        walletLabel={wallet.walletLabel}
        walletAddress={wallet.walletAddress}
      />
    </>
  );
}

export function WalletsBreakdown() {
  const { data, isLoading, error } = useWalletsBreakdown();
  const [filterType, setFilterType] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("totalPnL");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const wallets = useMemo(() => {
    if (!data?.wallets) return [];

    let filtered = data.wallets;

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter((w) => w.walletType === filterType);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      let aValue: number | string;
      let bValue: number | string;

      switch (sortField) {
        case "totalPnL":
          aValue = a.totalPnL;
          bValue = b.totalPnL;
          break;
        case "launchesCount":
          aValue = a.launchesCount;
          bValue = b.launchesCount;
          break;
        case "walletLabel":
          aValue = a.walletLabel.toLowerCase();
          bValue = b.walletLabel.toLowerCase();
          break;
        default:
          return 0;
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortDirection === "asc"
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });

    return filtered;
  }, [data?.wallets, filterType, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getUniqueTypes = () => {
    if (!data?.wallets) return [];
    return Array.from(new Set(
      data.wallets
        .map((w) => w.walletType)
        .filter((type): type is string => !!type) // Filter out null/undefined
    ));
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <TableRow key={`skeleton-${i}`} className="border-indigo-500/10">
            <TableRowSkeleton />
          </TableRow>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 sm:py-12 text-red-400">
        Error loading wallets breakdown. Please try again.
      </div>
    );
  }

  if (data?.wallets.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12 text-indigo-200/70">
        No wallets found. Add wallets in the setup page.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters and Sort Controls */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center justify-between">
        {/* Filter by Type */}
        <div className="flex items-center gap-2">
          <label className="text-xs sm:text-sm text-indigo-200/70 whitespace-nowrap">Filter:</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 text-xs sm:text-sm rounded-md border border-indigo-500/30 bg-[#0f0f15] text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            <option value="all">All Types</option>
            {getUniqueTypes().map((type) => (
              <option key={type} value={type}>
                {type && type.charAt ? type.charAt(0).toUpperCase() + type.slice(1) : type}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs sm:text-sm text-indigo-200/70 whitespace-nowrap">Sort by:</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("totalPnL")}
            className={`text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3 ${
              sortField === "totalPnL"
                ? "bg-indigo-500/20 text-indigo-300"
                : "text-indigo-200/70 hover:text-white"
            }`}
          >
            Total P&L
            {sortField === "totalPnL" ? (
              sortDirection === "asc" ? (
                <ArrowUp className="h-3 w-3 ml-1" />
              ) : (
                <ArrowDown className="h-3 w-3 ml-1" />
              )
            ) : (
              <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("launchesCount")}
            className={`text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3 ${
              sortField === "launchesCount"
                ? "bg-indigo-500/20 text-indigo-300"
                : "text-indigo-200/70 hover:text-white"
            }`}
          >
            Launches
            {sortField === "launchesCount" ? (
              sortDirection === "asc" ? (
                <ArrowUp className="h-3 w-3 ml-1" />
              ) : (
                <ArrowDown className="h-3 w-3 ml-1" />
              )
            ) : (
              <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("walletLabel")}
            className={`text-xs sm:text-sm h-7 sm:h-8 px-2 sm:px-3 ${
              sortField === "walletLabel"
                ? "bg-indigo-500/20 text-indigo-300"
                : "text-indigo-200/70 hover:text-white"
            }`}
          >
            Name
            {sortField === "walletLabel" ? (
              sortDirection === "asc" ? (
                <ArrowUp className="h-3 w-3 ml-1" />
              ) : (
                <ArrowDown className="h-3 w-3 ml-1" />
              )
            ) : (
              <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />
            )}
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-2 sm:mx-0">
        <div className="inline-block min-w-full align-middle px-2 sm:px-0">
          <Table>
            <TableHeader>
              <TableRow className="border-indigo-500/20 hover:bg-transparent">
                <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Wallet</TableHead>
                <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4 hidden sm:table-cell">Address</TableHead>
                <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Type</TableHead>
                <TableHead className="text-right text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Realized P&L</TableHead>
                <TableHead className="text-right text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Unrealized P&L</TableHead>
                <TableHead className="text-right text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Total P&L</TableHead>
              <TableHead className="text-center text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Launches</TableHead>
              <TableHead className="text-left text-xs sm:text-sm font-semibold text-indigo-200/80 py-3 sm:py-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wallets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-indigo-200/70">
                    No wallets match the selected filter.
                  </TableCell>
                </TableRow>
              ) : (
                wallets.map((wallet) => (
                  <WalletRow key={wallet.walletId} wallet={wallet} />
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
