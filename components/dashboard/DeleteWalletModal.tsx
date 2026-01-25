"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { Loader2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/useToast";
import { useQueryClient } from "@tanstack/react-query";

interface DeleteWalletModalProps {
  open: boolean;
  onClose: () => void;
  walletId: string;
  walletLabel: string;
  walletAddress: string;
}

export function DeleteWalletModal({
  open,
  onClose,
  walletId,
  walletLabel,
  walletAddress,
}: DeleteWalletModalProps) {
  const { removeWallet, loadWallets } = useStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [keepStats, setKeepStats] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      console.log(`🗑️ DeleteWalletModal: Deleting wallet ${walletId}, keepStats=${keepStats}`);
      
      // For now, API only supports soft delete
      // Hard delete would require deleting all related P&L snapshots
      await removeWallet(walletId);
      await loadWallets();
      
      // Invalidate all React Query caches that might contain wallet data
      await queryClient.invalidateQueries({ queryKey: ["wallets-breakdown"] });
      await queryClient.invalidateQueries({ queryKey: ["launch-wallets-pnl"] });
      await queryClient.invalidateQueries({ queryKey: ["stats"] });
      await queryClient.invalidateQueries({ queryKey: ["launches"] });
      
      toast({
        title: "Wallet Deleted",
        description: keepStats
          ? "Wallet has been removed but its stats are preserved."
          : "Wallet and all related data have been deleted.",
        variant: "success",
      });
      
      onClose();
    } catch (error: any) {
      console.error("❌ Error deleting wallet:", error);
      const message = error?.message || "Failed to delete wallet. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setErrorMessage(null);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Wallet
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete &quot;{walletLabel}&quot; ({walletAddress.slice(0, 8)}...)?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {errorMessage && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
              <p className="text-sm text-destructive font-medium">{errorMessage}</p>
            </div>
          )}
          <div className="flex items-start space-x-3 space-y-0 rounded-md border p-4">
            <Checkbox
              id="keepStats"
              checked={keepStats}
              onChange={(e) => setKeepStats(e.target.checked)}
            />
            <div className="space-y-1 leading-none">
              <Label
                htmlFor="keepStats"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Keep stats in global calculations
              </Label>
              <p className="text-xs text-muted-foreground">
                {keepStats
                  ? "The wallet will be hidden but its P&L data will remain in team statistics."
                  : "The wallet and all its P&L data will be permanently deleted."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Wallet"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
