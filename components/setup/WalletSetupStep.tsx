"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Wallet } from "@/types";

interface WalletSetupStepProps {
  onComplete: () => void;
  onBack: () => void;
}

const WALLET_TYPES = ["dev", "bundle", "volume", "holder", "team"];

export function WalletSetupStep({ onComplete, onBack }: WalletSetupStepProps) {
  const { wallets, addWallet, addWallets, removeWallet, updateWallet, completeSetup } = useStore();
  
  // Dev wallet
  const [devLabel, setDevLabel] = useState("Dev Wallet");
  const [devAddress, setDevAddress] = useState("");
  
  // Bundle wallets bulk
  const [bundleAddresses, setBundleAddresses] = useState("");
  
  // Edit mode
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editType, setEditType] = useState("");
  const [customType, setCustomType] = useState("");

  const devWallets = wallets.filter(w => w.type === "dev");
  const bundleWallets = wallets.filter(w => w.type !== "dev");

  const handleAddDevWallet = () => {
    if (!devAddress.trim()) {
      alert("Please enter a dev wallet address");
      return;
    }

    if (devWallets.length > 0) {
      alert("Dev wallet already added. Remove it first to add a new one.");
      return;
    }

    const wallet: Wallet = {
      id: crypto.randomUUID(),
      address: devAddress.trim(),
      label: devLabel.trim() || "Dev Wallet",
      type: "dev"
    };

    addWallet(wallet);
    setDevAddress("");
    setDevLabel("Dev Wallet");
  };

  const handleAddBundleWallets = () => {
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

    // Create wallets with auto-labels
    const currentBundleCount = bundleWallets.length;
    const newWallets: Wallet[] = addresses.map((address, index) => ({
      id: crypto.randomUUID(),
      address,
      label: `Bundle ${currentBundleCount + index + 1}`,
      type: "bundle"
    }));

    addWallets(newWallets);
    setBundleAddresses("");
  };

  const handleStartEdit = (wallet: Wallet) => {
    setEditingWallet(wallet);
    setEditLabel(wallet.label);
    setEditType(WALLET_TYPES.includes(wallet.type) ? wallet.type : "custom");
    setCustomType(WALLET_TYPES.includes(wallet.type) ? "" : wallet.type);
  };

  const handleSaveEdit = () => {
    if (!editingWallet) return;

    const finalType = editType === "custom" ? customType.trim() : editType;
    
    if (!editLabel.trim() || !finalType) {
      alert("Please fill label and type");
      return;
    }

    updateWallet(editingWallet.id, {
      label: editLabel.trim(),
      type: finalType
    });

    setEditingWallet(null);
    setEditLabel("");
    setEditType("");
    setCustomType("");
  };

  const handleCancelEdit = () => {
    setEditingWallet(null);
    setEditLabel("");
    setEditType("");
    setCustomType("");
  };

  const handleComplete = () => {
    if (devWallets.length === 0) {
      alert("Please add a dev wallet (required)");
      return;
    }

    if (wallets.length < 2) {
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
                          onClick={() => removeWallet(wallet.id)}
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
