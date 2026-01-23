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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useStore } from "@/lib/store";
import { getTokenMetadata } from "@/lib/pricing/dexscreener";
import { useToast } from "@/hooks/useToast";

interface AddLaunchModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddLaunchModal({ open, onClose }: AddLaunchModalProps) {
  const { wallets, addLaunch, loadLaunches } = useStore();
  const { toast } = useToast();
  const [tokenContract, setTokenContract] = useState("");
  const [selectedWallets, setSelectedWallets] = useState<Set<string>>(
    new Set(wallets.map((w) => w.id)) // Default: select all wallets
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!tokenContract || selectedWallets.size === 0) {
      toast({
        title: "Validation Error",
        description: "Please enter token contract and select at least one wallet",
        variant: "error",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Fetch token metadata from DexScreener
      console.log("🔍 Fetching token metadata from DexScreener...");
      const metadata = await getTokenMetadata(tokenContract.trim());

      // Optimistic update: launch will appear immediately
      await addLaunch({
        tokenContract: tokenContract.trim(),
        tokenTicker: metadata?.symbol || 'UNKNOWN',
        tokenName: metadata?.name || tokenContract.trim().slice(0, 8) + '...',
        tokenLogo: metadata?.logo || '',
        walletIds: Array.from(selectedWallets),
        launchedAt: new Date(), // Automatic timestamp - NOW
        status: "active",
      }, true); // Enable optimistic update

      console.log("✅ Launch created");
      
      toast({
        title: "Launch Added",
        description: `Successfully added ${metadata?.symbol || 'token'} to tracking.`,
        variant: "success",
      });
      
      // No need to reload - optimistic update already added it
      handleClose();
      setIsSubmitting(false);
    } catch (error) {
      console.error("❌ Error adding launch:", error);
      toast({
        title: "Failed to Add Launch",
        description: "Please check the token contract address and try again.",
        variant: "error",
      });
      
      // Create launch anyway with fallback data (optimistic)
      await addLaunch({
        tokenContract: tokenContract.trim(),
        tokenTicker: 'UNKNOWN',
        tokenName: tokenContract.trim().slice(0, 8) + '...',
        tokenLogo: '',
        walletIds: Array.from(selectedWallets),
        launchedAt: new Date(),
        status: "active",
      }, true); // Enable optimistic update
      
      toast({
        title: "Launch Added",
        description: "Launch added with default metadata. You can update it later.",
        variant: "success",
      });
      
      handleClose();
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setTokenContract("");
    setSelectedWallets(new Set(wallets.map((w) => w.id)));
    onClose();
  };

  const toggleWallet = (walletId: string) => {
    const newSelected = new Set(selectedWallets);
    if (newSelected.has(walletId)) {
      newSelected.delete(walletId);
    } else {
      newSelected.add(walletId);
    }
    setSelectedWallets(newSelected);
  };

  const selectAll = () => {
    if (selectedWallets.size === wallets.length) {
      setSelectedWallets(new Set());
    } else {
      setSelectedWallets(new Set(wallets.map((w) => w.id)));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Launch</DialogTitle>
          <DialogDescription>
            Create a new token launch and select wallets to track
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tokenContract">Token Contract Address (CA)</Label>
            <Input
              id="tokenContract"
              placeholder="e.g., 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83..."
              value={tokenContract}
              onChange={(e) => setTokenContract(e.target.value)}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Token name and ticker will be auto-detected
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label>Select Wallets to Track</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={selectAll}
              >
                {selectedWallets.size === wallets.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
            </div>
            <div className="border rounded-md p-3 max-h-48 overflow-y-auto space-y-2">
              {wallets.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No wallets available. Add wallets in setup first.
                </p>
              ) : (
                wallets.map((wallet) => (
                  <div key={wallet.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={wallet.id}
                      checked={selectedWallets.has(wallet.id)}
                      onChange={() => toggleWallet(wallet.id)}
                    />
                    <label
                      htmlFor={wallet.id}
                      className="text-sm flex-1 cursor-pointer"
                    >
                      <span className="font-medium">{wallet.label}</span>
                      <span className="text-muted-foreground ml-2 font-mono text-xs">
                        {wallet.address.slice(0, 4)}...{wallet.address.slice(-4)}
                      </span>
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding..." : "Add Launch"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
