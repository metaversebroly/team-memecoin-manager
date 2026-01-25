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

interface AddWalletModalProps {
  open: boolean;
  onClose: () => void;
}

const WALLET_TYPES = ["dev", "bundle", "volume", "holder", "team"];

export function AddWalletModal({ open, onClose }: AddWalletModalProps) {
  const { addWallet, loadWallets, wallets } = useStore();
  const { toast } = useToast();
  const getStoreState = () => useStore.getState();
  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [type, setType] = useState("bundle");
  const [customType, setCustomType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (open) {
      setLabel("");
      setAddress("");
      setType("bundle");
      setCustomType("");
      setErrorMessage(null);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    if (!address.trim()) {
      setErrorMessage("Please enter a wallet address");
      setIsSubmitting(false);
      return;
    }

    if (!label.trim()) {
      setErrorMessage("Please enter a label");
      setIsSubmitting(false);
      return;
    }

    try {
      const finalType = type === "custom" ? customType.trim() : type;
      
      if (!finalType) {
        setErrorMessage("Please select or enter a wallet type");
        setIsSubmitting(false);
        return;
      }

      // Check if wallet already exists in current list
      const currentWallets = getStoreState().wallets;
      const walletExists = currentWallets.some(
        w => w.address.toLowerCase() === address.trim().toLowerCase()
      );

      await addWallet({
        address: address.trim(),
        label: label.trim(),
        type: finalType,
      });
      
      // Check if wallet is now in the store (addWallet should have added it)
      const updatedWallets = getStoreState().wallets;
      const walletNowExists = updatedWallets.some(
        w => w.address.toLowerCase() === address.trim().toLowerCase()
      );
      
      if (!walletNowExists) {
        // Wallet wasn't added to store, reload from API (might have been restored)
        console.log("⚠️ Wallet not in store after addWallet, reloading from API...");
        await loadWallets();
      }
      
      // Final check after potential reload
      const finalWallets = getStoreState().wallets;
      const finalWalletExists = finalWallets.some(
        w => w.address.toLowerCase() === address.trim().toLowerCase()
      );
      
      if (finalWalletExists) {
        if (walletExists) {
          toast({
            title: "Wallet Updated",
            description: "Wallet information has been updated.",
            variant: "success",
          });
        } else {
          toast({
            title: "Wallet Added",
            description: "Wallet has been added successfully.",
            variant: "success",
          });
        }
        onClose();
      } else {
        // This shouldn't happen, but handle it gracefully
        throw new Error("Wallet was not added. Please try again.");
      }
    } catch (error: any) {
      console.error("Error adding wallet:", error);
      const message = error?.message || "Failed to add wallet. Please try again.";
      setErrorMessage(message);
      
      // Try to reload wallets anyway to see current state
      try {
        await loadWallets();
        const currentWallets = getStoreState().wallets;
        const walletExists = currentWallets.some(
          w => w.address.toLowerCase() === address.trim().toLowerCase()
        );
        
        if (walletExists) {
          // Wallet actually exists, show success message
          toast({
            title: "Wallet Already Exists",
            description: "This wallet is already in your list.",
            variant: "success",
          });
          onClose();
        }
      } catch (reloadError) {
        console.error("Error reloading wallets:", reloadError);
      }
    } finally {
      setIsSubmitting(false);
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
          <DialogTitle>Add New Wallet</DialogTitle>
          <DialogDescription>
            Add a new wallet to track P&L performance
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
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Wallet Address</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter Solana wallet address"
              required
              disabled={isSubmitting}
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              disabled={isSubmitting}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {WALLET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
              <option value="custom">Custom</option>
            </select>
          </div>

          {type === "custom" && (
            <div className="space-y-2">
              <Label htmlFor="customType">Custom Type</Label>
              <Input
                id="customType"
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                placeholder="Enter custom type"
                required={type === "custom"}
                disabled={isSubmitting}
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Wallet"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
