"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { TrendingUp, Wallet, BarChart3 } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const isSetupComplete = useStore((state) => state.isSetupComplete);

  const handleGetStarted = () => {
    if (isSetupComplete) {
      router.push("/dashboard");
    } else {
      router.push("/setup");
    }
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

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-5xl font-bold tracking-tight">
              Track Your Memecoin
              <br />
              <span className="text-primary">Launch Performance</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Manage multiple token launches, track P&L across all your wallets,
              and get real-time performance insights—all in one clean dashboard.
            </p>
          </div>

          <div className="flex justify-center gap-4">
            <Button size="lg" onClick={handleGetStarted} className="text-lg px-8">
              {isSetupComplete ? "Go to Dashboard" : "Get Started"}
            </Button>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Card className="border-2">
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-center">
                  <div className="p-3 rounded-full bg-primary/10">
                    <Wallet className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold text-lg">Multi-Wallet Tracking</h3>
                <p className="text-sm text-muted-foreground">
                  Track unlimited wallets across all your launches. Add dev and
                  bundle wallets with custom labels.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-center">
                  <div className="p-3 rounded-full bg-primary/10">
                    <BarChart3 className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold text-lg">Real-Time P&L</h3>
                <p className="text-sm text-muted-foreground">
                  See live profit/loss calculations per token and global P&L
                  across all launches.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-center">
                  <div className="p-3 rounded-full bg-primary/10">
                    <TrendingUp className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold text-lg">Launch Overview</h3>
                <p className="text-sm text-muted-foreground">
                  Quick snapshot of all your launches with status, capital, and
                  performance metrics.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Built for teams launching memecoins on Solana
          </p>
        </div>
      </footer>
    </div>
  );
}
