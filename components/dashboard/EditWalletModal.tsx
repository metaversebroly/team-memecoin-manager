"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/useToast";

interface EditWalletModalProps {
  open: boolean;
  onClose: () => void;
  walletId: string;
  walletLabel: string;
  walletAddress: string;
  walletType: string;
}

export function EditWalletModal({
  open,
  onClose,
  walletId,
  walletLabel: initialLabel,
  walletAddress: initialAddress,
  walletType: initialType,
}: EditWalletModalProps) {
  const { updateWallet, loadWallets } = useStore();
  const { toast } = useToast();
  const [label, setLabel] = useState(initialLabel);
  const [address, setAddress] = useState(initialAddress);
  const [type, setType] = useState(initialType);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reset form when modal opens/closes or wallet changes
  useEffect(() => {
    if (open) {
      setLabel(initialLabel);
      setAddress(initialAddress);
      setType(initialType);
      setErrorMessage(null);
    }
  }, [open, initialLabel, initialAddress, initialType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setErrorMessage(null);

    try {
      const updateData: any = {};
      if (label !== initialLabel) updateData.label = label.trim();
      if (address !== initialAddress) updateData.address = address.trim();
      if (type !== initialType) updateData.type = type;

      if (Object.keys(updateData).length === 0) {
        onClose();
        return;
      }

      await updateWallet(walletId, updateData);
      await loadWallets();
      
      toast({
        title: "Wallet Updated",
        description: "Wallet information has been updated successfully.",
        variant: "success",
      });
      
      onClose();
    } catch (error: any) {
      console.error("Error updating wallet:", error);
      const message = error?.message || "Failed to update wallet. Please try again.";
      setErrorMessage(message);
    } finally {
      setIsUpdating(false);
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
          <DialogTitle>Edit Wallet</DialogTitle>
          <DialogDescription>
            Update wallet information. Changes will be reflected immediately.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
              <p className="text-sm text-destructive font-medium">{errorMessage}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="label">Label</Label>
            <Input
              id="label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Dev Wallet, Bundle 1"
              required
              disabled={isUpdating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Solana wallet address"
              required
              disabled={isUpdating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              disabled={isUpdating}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="dev">Dev</option>
              <option value="bundle">Bundle</option>
              <option value="volume">Volume</option>
              <option value="holder">Holder</option>
              <option value="team">Team</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Wallet"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
