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
import { useQueryClient } from "@tanstack/react-query";

interface DeleteLaunchModalProps {
  open: boolean;
  onClose: () => void;
  launchId: string;
  launchName: string;
}

export function DeleteLaunchModal({
  open,
  onClose,
  launchId,
  launchName,
}: DeleteLaunchModalProps) {
  const { removeLaunch, loadLaunches } = useStore();
  const queryClient = useQueryClient();
  const [keepStats, setKeepStats] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      console.log(`🗑️ DeleteLaunchModal: Deleting launch ${launchId}, keepStats=${keepStats}`);
      
      // Optimistic update: launch will disappear immediately
      await removeLaunch(launchId, keepStats, true); // Enable optimistic update
      
      // Invalidate React Query caches to refresh stats
      await queryClient.invalidateQueries({ queryKey: ["stats"] });
      await queryClient.invalidateQueries({ queryKey: ["launches"] });
      await queryClient.invalidateQueries({ queryKey: ["wallets-breakdown"] });
      await queryClient.invalidateQueries({ queryKey: ["launch-wallets-pnl"] });
      
      // No need to reload - optimistic update already removed it
      onClose();
    } catch (error: any) {
      console.error("❌ Error deleting launch:", error);
      const message = error?.message || "Failed to delete launch. Please try again.";
      setErrorMessage(message);
      // Launch will be restored automatically by rollback in store
      // Don't close modal on error, let user see the error
    } finally {
      setIsDeleting(false);
    }
  };

  // Reset error when modal opens/closes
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
            Delete Launch
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete &quot;{launchName}&quot;?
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
                  ? "The launch will be hidden but its P&L data will remain in team statistics."
                  : "The launch and all its P&L data will be permanently deleted."}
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
              "Delete Launch"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
