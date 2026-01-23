"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { TrendingUp, Wallet, BarChart3, Zap, Shield, ArrowRight, Sparkles, Activity } from "lucide-react";

/**
 * STYLE 2: Jupiter-Inspired
 * - Dark futuriste avec accents néon
 * - Effets de glow
 * - Animations plus marquées
 * - Style tech/cyber
 */
export default function HomeJupiterStyle() {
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
    <div className="min-h-screen relative overflow-hidden bg-[#0a0a0f]">
      {/* Animated background with particles effect */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_50%,rgba(120,119,198,0.1),transparent_50%)]" />
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_50%,rgba(99,102,241,0.1),transparent_50%)]" />
        <div className="absolute bottom-0 left-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_100%,rgba(139,92,246,0.1),transparent_50%)]" />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#6366f120_1px,transparent_1px),linear-gradient(to_bottom,#6366f120_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-indigo-500/20 bg-[#0a0a0f]/80 backdrop-blur-2xl sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-50" />
                <div className="relative p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
              </div>
              <h1 className="text-xl font-bold text-white">Team Memecoin Manager</h1>
            </div>
            <Button 
              variant="ghost" 
              onClick={handleGetStarted}
              className="hidden sm:flex items-center gap-2 text-indigo-300 hover:text-white hover:bg-indigo-500/20"
            >
              {isSetupComplete ? "Dashboard" : "Get Started"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Hero Section */}
        <main className="container mx-auto px-4 py-20 sm:py-32">
          <div className="max-w-6xl mx-auto">
            {/* Hero Content */}
            <div className="text-center space-y-8 mb-20">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-sm text-indigo-300 mb-4 backdrop-blur-sm shadow-lg shadow-indigo-500/20">
                <Sparkles className="h-4 w-4" />
                <span>Built for Solana Memecoin Teams</span>
              </div>
              
              <div className="space-y-6">
                <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold tracking-tight">
                  <span className="text-white">Track Your</span>
                  <br />
                  <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Memecoin
                  </span>
                  <br />
                  <span className="text-white">Launch Performance</span>
                </h1>
                <p className="text-xl sm:text-2xl text-indigo-200/80 max-w-3xl mx-auto leading-relaxed">
                  Manage multiple token launches, track P&L across all your wallets,
                  and get real-time performance insights—all in one clean dashboard.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                <Button 
                  size="lg" 
                  onClick={handleGetStarted} 
                  className="text-lg px-8 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50 group relative overflow-hidden"
                >
                  <span className="relative z-10 flex items-center">
                    {isSetupComplete ? "Go to Dashboard" : "Get Started"}
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => router.push("/dashboard")}
                  className="text-lg px-8 h-14 border-indigo-500/30 text-indigo-300 hover:text-white hover:bg-indigo-500/20 hover:border-indigo-500/50 backdrop-blur-sm"
                >
                  View Demo
                </Button>
              </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-20">
              {[
                { value: "100%", label: "On-Chain Accuracy", icon: Shield, color: "from-green-400 to-emerald-500" },
                { value: "∞", label: "Unlimited Wallets", icon: Wallet, color: "from-blue-400 to-cyan-500" },
                { value: "Real-Time", label: "P&L Updates", icon: Activity, color: "from-purple-400 to-pink-500" },
              ].map((stat, i) => (
                <Card key={i} className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all hover:scale-105 group relative overflow-hidden">
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                  <CardContent className="pt-6 pb-6 text-center relative z-10">
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${stat.color} mb-3 shadow-lg`}>
                      <stat.icon className="h-6 w-6 text-white" />
                    </div>
                    <div className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-2`}>
                      {stat.value}
                    </div>
                    <div className="text-sm text-indigo-200/60">{stat.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Feature Cards */}
            <div className="space-y-6">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold mb-3 text-white">Everything You Need</h2>
                <p className="text-indigo-200/80 text-lg">
                  Powerful features designed for professional memecoin teams
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { icon: Wallet, title: "Multi-Wallet Tracking", desc: "Track unlimited wallets across all your launches. Add dev and bundle wallets with custom labels and types.", color: "from-blue-400 to-cyan-500" },
                  { icon: BarChart3, title: "Real-Time P&L", desc: "See live profit/loss calculations per token and global P&L across all launches. Calculated from on-chain transactions.", color: "from-purple-400 to-pink-500" },
                  { icon: TrendingUp, title: "Launch Overview", desc: "Quick snapshot of all your launches with status, capital, and performance metrics. Track wins, losses, and ROI.", color: "from-green-400 to-emerald-500" },
                  { icon: Zap, title: "Lightning Fast", desc: "Optimized performance with caching and batch requests. Get instant updates without waiting.", color: "from-yellow-400 to-orange-500" },
                  { icon: Shield, title: "Secure & Private", desc: "Your data is stored securely. All calculations happen server-side with encrypted connections.", color: "from-indigo-400 to-purple-500" },
                  { icon: BarChart3, title: "Advanced Analytics", desc: "Win rate, average profit/loss, best launches, and detailed performance breakdowns per wallet.", color: "from-pink-400 to-rose-500" },
                ].map((feature, i) => (
                  <Card key={i} className="border border-indigo-500/20 bg-[#0f0f15]/80 backdrop-blur-xl hover:bg-[#151520] hover:border-indigo-500/40 transition-all group relative overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                    <CardContent className="pt-6 space-y-4 relative z-10">
                      <div className="flex justify-center">
                        <div className={`p-4 rounded-2xl bg-gradient-to-br ${feature.color} group-hover:scale-110 transition-transform shadow-lg`}>
                          <feature.icon className="h-8 w-8 text-white" />
                        </div>
                      </div>
                      <div className="space-y-2 text-center">
                        <h3 className="font-semibold text-lg text-white">{feature.title}</h3>
                        <p className="text-sm text-indigo-200/60 leading-relaxed">{feature.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* CTA Section */}
            <div className="mt-20 text-center">
              <Card className="border border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 opacity-50" />
                <CardContent className="pt-12 pb-12 px-6 relative z-10">
                  <h2 className="text-4xl font-bold mb-4 text-white">Ready to Get Started?</h2>
                  <p className="text-indigo-200/80 mb-8 max-w-2xl mx-auto text-lg">
                    Join teams already tracking their memecoin launches with precision and ease.
                  </p>
                  <Button 
                    size="lg" 
                    onClick={handleGetStarted}
                    className="text-lg px-8 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white border-0 shadow-lg shadow-indigo-500/50 group relative overflow-hidden"
                  >
                    <span className="relative z-10 flex items-center">
                      {isSetupComplete ? "Go to Dashboard" : "Start Tracking Now"}
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-indigo-500/20 mt-20 bg-[#0a0a0f]/80 backdrop-blur-2xl">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center space-x-2">
                <div className="p-1 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                <p className="text-sm font-medium text-white">Team Memecoin Manager</p>
              </div>
              <p className="text-sm text-indigo-200/60 text-center sm:text-right">
                Built for teams launching memecoins on Solana
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
