"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { TrendingUp, Plus, X } from "lucide-react";
import type { Wallet } from "@/types";

export default function SetupPage() {
  const router = useRouter();
  const { addWallet, completeSetup } = useStore();
  
  const [wallets, setWallets] = useState<Array<{ address: string; label: string }>>([
    { address: "", label: "Dev Wallet" },
  ]);

  const addWalletField = () => {
    setWallets([...wallets, { address: "", label: `Bundle ${wallets.length}` }]);
  };

  const removeWalletField = (index: number) => {
    if (wallets.length > 1) {
      setWallets(wallets.filter((_, i) => i !== index));
    }
  };

  const updateWallet = (index: number, field: "address" | "label", value: string) => {
    const updated = [...wallets];
    updated[index][field] = value;
    setWallets(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    const validWallets = wallets.filter(
      (w) => w.address.trim() !== "" && w.label.trim() !== ""
    );

    if (validWallets.length === 0) {
      alert("Please add at least one wallet");
      return;
    }

    // Save wallets to store
    validWallets.forEach((wallet) => {
      const walletData: Wallet = {
        id: crypto.randomUUID(),
        address: wallet.address.trim(),
        label: wallet.label.trim(),
      };
      addWallet(walletData);
    });

    completeSetup();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Team Memecoin Manager</h1>
          </div>
        </div>
      </header>

      {/* Setup Form */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold mb-2">Setup Your Wallet Pool</h2>
            <p className="text-muted-foreground">
              Add your wallet addresses. You can reuse these across multiple launches.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card>
              <CardHeader>
                <CardTitle>Wallet Addresses</CardTitle>
                <CardDescription>
                  Add all wallets you want to track (dev wallet + bundle wallets)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {wallets.map((wallet, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor={`label-${index}`}>Label</Label>
                      <Input
                        id={`label-${index}`}
                        placeholder="e.g., Dev Wallet, Bundle 1"
                        value={wallet.label}
                        onChange={(e) => updateWallet(index, "label", e.target.value)}
                      />
                    </div>
                    <div className="flex-[2] space-y-2">
                      <Label htmlFor={`address-${index}`}>Wallet Address</Label>
                      <Input
                        id={`address-${index}`}
                        placeholder="Enter Solana wallet address"
                        value={wallet.address}
                        onChange={(e) => updateWallet(index, "address", e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-8"
                      onClick={() => removeWalletField(index)}
                      disabled={wallets.length === 1}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addWalletField}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Wallet
                </Button>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/")}
              >
                Cancel
              </Button>
              <Button type="submit">Complete Setup</Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
