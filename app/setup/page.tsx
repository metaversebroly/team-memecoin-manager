"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TrendingUp } from "lucide-react";
import { TeamSetupStep } from "@/components/setup/TeamSetupStep";
import { WalletSetupStep } from "@/components/setup/WalletSetupStep";
import { useStore } from "@/lib/store";

export default function SetupPage() {
  const router = useRouter();
  const { loadSolPrice } = useStore();
  const [currentStep, setCurrentStep] = useState<"team" | "wallets">("team");

  // Load SOL price on mount
  useEffect(() => {
    loadSolPrice();
  }, [loadSolPrice]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Team Memecoin Manager</h1>
            </div>
            {/* Stepper */}
            <div className="flex items-center gap-2 text-sm">
              <div className={`flex items-center gap-2 ${currentStep === "team" ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep === "team" ? "border-primary bg-primary text-primary-foreground" : "border-muted"}`}>
                  1
                </div>
                <span>Team</span>
              </div>
              <div className="w-8 h-px bg-border" />
              <div className={`flex items-center gap-2 ${currentStep === "wallets" ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep === "wallets" ? "border-primary bg-primary text-primary-foreground" : "border-muted"}`}>
                  2
                </div>
                <span>Wallets</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Setup Steps */}
      <main className="container mx-auto px-4 py-12">
        {currentStep === "team" ? (
          <TeamSetupStep 
            onNext={() => setCurrentStep("wallets")}
            onSkip={() => setCurrentStep("wallets")}
          />
        ) : (
          <WalletSetupStep 
            onComplete={() => router.push("/dashboard")}
            onBack={() => setCurrentStep("team")}
          />
        )}
      </main>
    </div>
  );
}
