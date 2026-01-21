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
import type { Launch } from "@/types";

interface AddLaunchModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddLaunchModal({ open, onClose }: AddLaunchModalProps) {
  const { wallets, addLaunch } = useStore();
  const [tokenName, setTokenName] = useState("");
  const [tokenContract, setTokenContract] = useState("");
  const [initialCapital, setInitialCapital] = useState("");
  const [selectedWallets, setSelectedWallets] = useState<Set<string>>(new Set());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!tokenName || !tokenContract || !initialCapital || selectedWallets.size === 0) {
      alert("Please fill all fields and select at least one wallet");
      return;
    }

    const launch: Launch = {
      id: crypto.randomUUID(),
      tokenName: tokenName.trim(),
      tokenContract: tokenContract.trim(),
      walletIds: Array.from(selectedWallets),
      initialCapital: parseFloat(initialCapital),
      launchDate: new Date(),
      status: "active",
    };

    addLaunch(launch);
    handleClose();
  };

  const handleClose = () => {
    setTokenName("");
    setTokenContract("");
    setInitialCapital("");
    setSelectedWallets(new Set());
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
            <Label htmlFor="tokenName">Token Name</Label>
            <Input
              id="tokenName"
              placeholder="e.g., PEPE"
              value={tokenName}
              onChange={(e) => setTokenName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tokenContract">Token Contract Address</Label>
            <Input
              id="tokenContract"
              placeholder="Enter Solana token address"
              value={tokenContract}
              onChange={(e) => setTokenContract(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="initialCapital">Initial Capital ($)</Label>
            <Input
              id="initialCapital"
              type="number"
              step="0.01"
              placeholder="e.g., 10000"
              value={initialCapital}
              onChange={(e) => setInitialCapital(e.target.value)}
            />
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
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Add Launch</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
