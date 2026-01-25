"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { useQueryClient } from "@tanstack/react-query";

interface WalletSetupStepProps {
  onComplete: () => void;
  onBack: () => void;
}

const WALLET_TYPES = ["dev", "bundle", "volume", "holder", "team"];

export function WalletSetupStep({ onComplete, onBack }: WalletSetupStepProps) {
  const { wallets, addWallet, addWallets, removeWallet, updateWallet, completeSetup, loadWallets } = useStore();
  const queryClient = useQueryClient();
  const getStoreState = () => useStore.getState();
  
  // Dev wallet
  const [devLabel, setDevLabel] = useState("Dev Wallet");
  const [devAddress, setDevAddress] = useState("");
  
  // Bundle wallets bulk
  const [bundleAddresses, setBundleAddresses] = useState("");
  
  // Edit mode
  const [editingWallet, setEditingWallet] = useState<any>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editType, setEditType] = useState("");
  const [customType, setCustomType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing wallets on mount
  useEffect(() => {
    console.log("🔄 WalletSetupStep: Loading wallets on mount...");
    loadWallets().then(() => {
      console.log("✅ WalletSetupStep: Wallets loaded:", wallets.length);
    }).catch((error) => {
      console.error("❌ WalletSetupStep: Error loading wallets:", error);
    });
  }, [loadWallets]);

  const devWallets = wallets.filter(w => w.type === "dev");
  const bundleWallets = wallets.filter(w => w.type !== "dev");

  const handleAddDevWallet = async () => {
    if (!devAddress.trim()) {
      alert("Please enter a dev wallet address");
      return;
    }

    if (devWallets.length > 0) {
      alert("Dev wallet already added. Remove it first to add a new one.");
      return;
    }

    setIsSubmitting(true);
    try {
      const finalLabel = devLabel.trim() || "Dev Wallet";
      const trimmedAddress = devAddress.trim();
      console.log("📝 Adding dev wallet:", { address: trimmedAddress.slice(0, 8) + "...", label: finalLabel });
      
      // Check if wallet already exists in local state
      const existingWallet = wallets.find(w => w.address.toLowerCase() === trimmedAddress.toLowerCase());
      if (existingWallet) {
        console.log("✅ Wallet already in local state:", existingWallet.id);
        alert("This wallet is already in your list.");
        setDevAddress("");
        setDevLabel("Dev Wallet");
        setIsSubmitting(false);
        return;
      }
      
      await addWallet({
        address: trimmedAddress,
        label: finalLabel,
        type: "dev"
      });
      
      // Always reload wallets to ensure state is synced with server
      console.log("🔄 Reloading wallets after add...");
      await loadWallets();
      
      setDevAddress("");
      setDevLabel("Dev Wallet");
    } catch (error: any) {
      console.error("Error adding dev wallet:", error);
      const errorMessage = error?.message || error?.error || "Failed to add dev wallet. Please try again.";
      
      // Always reload wallets on error to sync with server
      console.log("🔄 Reloading wallets after error...");
      try {
        await loadWallets();
      } catch (reloadError) {
        console.error("Error reloading wallets:", reloadError);
      }
      
      // If wallet already exists or was restored, show friendly message
      if (errorMessage.includes("already") || errorMessage.includes("already in use")) {
        // Check if wallet was actually added (might have been restored)
        const currentWallets = getStoreState().wallets;
        const walletExists = currentWallets.some(w => w.address.toLowerCase() === devAddress.trim().toLowerCase());
        
        if (walletExists) {
          alert("This wallet has been restored and added to your list.");
        } else {
          alert("This wallet is already in your list. It has been loaded.");
        }
      } else {
        alert(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddBundleWallets = async () => {
    if (!bundleAddresses.trim()) {
      alert("Please paste bundle wallet addresses");
      return;
    }

    // Parse addresses: split by newlines AND spaces
    const addresses = bundleAddresses
      .split(/[\n\s]+/)
      .map(addr => addr.trim())
      .filter(addr => addr.length > 0);

    if (addresses.length === 0) {
      alert("No valid addresses found");
      return;
    }

    setIsSubmitting(true);
    try {
      // Create wallets with auto-labels
      const currentBundleCount = bundleWallets.length;
      const newWallets = addresses.map((address, index) => ({
        address,
        label: `Bundle ${currentBundleCount + index + 1}`,
        type: "bundle"
      }));

      await addWallets(newWallets);
      
      // Reload wallets to ensure sync
      await loadWallets();
      
      setBundleAddresses("");
    } catch (error: any) {
      console.error("Error adding bundle wallets:", error);
      const errorMessage = error?.message || "Failed to add bundle wallets. Please try again.";
      
      // Reload wallets even on error to sync state
      try {
        await loadWallets();
      } catch (reloadError) {
        console.error("Error reloading wallets:", reloadError);
      }
      
      // Check if wallets were actually added (might have been restored)
      const currentWallets = getStoreState().wallets;
      const addedCount = currentWallets.filter(w => 
        newWallets.some(nw => nw.address.toLowerCase() === w.address.toLowerCase())
      ).length;
      
      if (addedCount > 0) {
        alert(`Some wallets have been restored and added (${addedCount}/${newWallets.length}). Please check your list.`);
      } else {
        alert(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (wallet: any) => {
    setEditingWallet(wallet);
    setEditLabel(wallet.label);
    setEditType(WALLET_TYPES.includes(wallet.type) ? wallet.type : "custom");
    setCustomType(WALLET_TYPES.includes(wallet.type) ? "" : wallet.type);
  };

  const handleSaveEdit = async () => {
    if (!editingWallet) return;

    const finalType = editType === "custom" ? customType.trim() : editType;
    
    if (!editLabel.trim() || !finalType) {
      alert("Please fill label and type");
      return;
    }

    setIsSubmitting(true);
    try {
      await updateWallet(editingWallet.id, {
        label: editLabel.trim(),
        type: finalType
      });

      setEditingWallet(null);
      setEditLabel("");
      setEditType("");
      setCustomType("");
    } catch (error) {
      console.error("Error updating wallet:", error);
      alert("Failed to update wallet. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingWallet(null);
    setEditLabel("");
    setEditType("");
    setCustomType("");
  };

  const handleDelete = async (walletId: string) => {
    if (!confirm("Are you sure you want to delete this wallet?")) {
      return;
    }

    setIsSubmitting(true);
    try {
      await removeWallet(walletId);
      // Reload wallets to ensure UI is updated
      await loadWallets();
      
      // Invalidate React Query caches
      await queryClient.invalidateQueries({ queryKey: ["wallets-breakdown"] });
      await queryClient.invalidateQueries({ queryKey: ["launch-wallets-pnl"] });
      await queryClient.invalidateQueries({ queryKey: ["stats"] });
      await queryClient.invalidateQueries({ queryKey: ["launches"] });
    } catch (error) {
      console.error("Error deleting wallet:", error);
      alert("Failed to delete wallet. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async () => {
    // Reload wallets before validation to ensure state is synced
    try {
      await loadWallets();
    } catch (error) {
      console.error("Error reloading wallets before complete:", error);
    }
    
    // Re-check after reload
    const currentDevWallets = wallets.filter(w => w.type === "dev");
    const currentWallets = wallets;
    
    if (currentDevWallets.length === 0) {
      alert("Please add a dev wallet (required)");
      return;
    }

    if (currentWallets.length < 2) {
      const confirm = window.confirm("You only have a dev wallet. Add bundle wallets?");
      if (!confirm) return;
    }

    completeSetup();
    onComplete();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Wallet Setup</h2>
        <p className="text-muted-foreground">
          Add your dev wallet and bundle wallets
        </p>
      </div>

      {/* Dev Wallet */}
      <Card>
        <CardHeader>
          <CardTitle>Dev Wallet (Required)</CardTitle>
          <CardDescription>Add your main development wallet</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {devWallets.length === 0 ? (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="devLabel">Label</Label>
                <Input
                  id="devLabel"
                  placeholder="Dev Wallet"
                  value={devLabel}
                  onChange={(e) => setDevLabel(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="devAddress">Wallet Address</Label>
                <Input
                  id="devAddress"
                  placeholder="Enter Solana wallet address"
                  value={devAddress}
                  onChange={(e) => setDevAddress(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <Button onClick={handleAddDevWallet} className="w-full">
                Add Dev Wallet
              </Button>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">
              ✓ Dev wallet added
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bundle Wallets */}
      <Card>
        <CardHeader>
          <CardTitle>Bundle Wallets</CardTitle>
          <CardDescription>
            Paste all addresses (one per line or separated by space)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="bundleAddresses">Bundle Addresses</Label>
            <textarea
              id="bundleAddresses"
              className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
              placeholder="7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TqEbYx9pump&#10;ABC123XYZ456 DEF789GHI012&#10;JKL345MNO678"
              value={bundleAddresses}
              onChange={(e) => setBundleAddresses(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Separate addresses by newlines or spaces
            </p>
          </div>
          <Button onClick={handleAddBundleWallets} className="w-full" variant="outline">
            Add Bundle Wallets
          </Button>
        </CardContent>
      </Card>

      {/* Wallet List */}
      {wallets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Wallets Added: {devWallets.length} dev + {bundleWallets.length} bundles</CardTitle>
            <CardDescription>
              ✓ You can rename wallets and change types here
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {wallets.map((wallet) => (
                <div key={wallet.id} className="flex items-center justify-between p-3 border rounded-lg">
                  {editingWallet?.id === wallet.id ? (
                    // Edit mode
                    <div className="flex-1 space-y-3">
                      <Input
                        value={editLabel}
                        onChange={(e) => setEditLabel(e.target.value)}
                        placeholder="Label"
                        className="text-sm"
                      />
                      <div className="space-y-2">
                        <select
                          value={editType}
                          onChange={(e) => setEditType(e.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                        >
                          {WALLET_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                          <option value="custom">Custom...</option>
                        </select>
                        {editType === "custom" && (
                          <Input
                            value={customType}
                            onChange={(e) => setCustomType(e.target.value)}
                            placeholder="Enter custom type"
                            className="text-sm"
                          />
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    // View mode
                    <>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{wallet.label}</span>
                          <Badge variant="outline" className="text-xs">{wallet.type}</Badge>
                        </div>
                        <span className="text-xs text-muted-foreground font-mono">
                          {wallet.address.slice(0, 4)}...{wallet.address.slice(-4)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleStartEdit(wallet)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(wallet.id)}
                          disabled={isSubmitting}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between gap-4">
        <Button type="button" variant="outline" onClick={onBack} size="lg">
          Back
        </Button>
        <Button onClick={handleComplete} size="lg">
          Complete Setup
        </Button>
      </div>
    </div>
  );
}
