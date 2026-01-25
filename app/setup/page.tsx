"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TeamSetupStep } from "@/components/setup/TeamSetupStep";
import { WalletSetupStep } from "@/components/setup/WalletSetupStep";
import { useStore } from "@/lib/store";
import { Logo } from "@/components/layout/Logo";

export default function SetupPage() {
  const router = useRouter();
  const { loadSolPrice, checkSetupComplete } = useStore();
  const [currentStep, setCurrentStep] = useState<"team" | "wallets">("team");
  
  // Check if setup is already complete on mount
  // Only redirect if user has wallets (setup truly complete)
  useEffect(() => {
    const checkSetup = async () => {
      const store = useStore.getState();
      // If user has wallets, setup is complete, redirect to dashboard
      if (store.wallets.length > 0) {
        const isComplete = await checkSetupComplete();
        if (isComplete) {
          console.log("✅ Setup already complete with wallets, redirecting to dashboard");
          router.push("/dashboard");
        }
      }
    };
    checkSetup();
  }, [checkSetupComplete, router]);

  // Load SOL price on mount
  useEffect(() => {
    loadSolPrice();
  }, [loadSolPrice]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0a0a0f]">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -left-1/2 w-[200%] h-[200%] bg-gradient-to-br from-purple-500/10 via-indigo-500/10 to-blue-500/10 animate-pulse" />
        <div className="absolute top-1/2 -right-1/2 w-[200%] h-[200%] bg-gradient-to-tl from-cyan-500/10 via-purple-500/10 to-pink-500/10 animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f110_1px,transparent_1px),linear-gradient(to_bottom,#6366f110_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-indigo-500/20 bg-[#0a0a0f]/80 backdrop-blur-2xl sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 sm:py-4">
            <div className="flex items-center justify-between">
              <Logo showText={true} size="md" />
              
              {/* Stepper */}
              <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
                <div className={`flex items-center gap-2 ${currentStep === "team" ? "text-indigo-300 font-semibold" : "text-indigo-200/50"}`}>
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                    currentStep === "team" 
                      ? "border-indigo-400 bg-indigo-500/30 text-indigo-300 shadow-lg shadow-indigo-500/30" 
                      : "border-indigo-500/30 text-indigo-200/50"
                  }`}>
                    1
                  </div>
                  <span className="hidden sm:inline">Team</span>
                </div>
                <div className="w-6 sm:w-8 h-px bg-indigo-500/30" />
                <div className={`flex items-center gap-2 ${currentStep === "wallets" ? "text-indigo-300 font-semibold" : "text-indigo-200/50"}`}>
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                    currentStep === "wallets" 
                      ? "border-indigo-400 bg-indigo-500/30 text-indigo-300 shadow-lg shadow-indigo-500/30" 
                      : "border-indigo-500/30 text-indigo-200/50"
                  }`}>
                    2
                  </div>
                  <span className="hidden sm:inline">Wallets</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Setup Steps */}
        <main className="container mx-auto px-4 py-8 sm:py-12">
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
    </div>
  );
}
